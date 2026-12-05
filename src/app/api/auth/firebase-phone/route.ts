import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { createSession } from "@/lib/auth/session";
import { hashPassword, passwordPolicy } from "@/lib/auth/password";
import { verifyFirebasePhoneIdToken } from "@/lib/firebase/verify";
import { normalizeIndianMobile } from "@/lib/whatsapp/send";
import { brandedHtml, sendEmail } from "@/lib/email/send";
import { rateLimit } from "@/lib/rate-limit";
import { AppError, ErrorCode } from "@/lib/errors";

const checkSchema = z.object({
  phone: z.string().trim().min(8).max(20),
  purpose: z.enum(["login", "signup"]).default("login"),
});

const verifySchema = z.object({
  idToken: z.string().min(20),
  purpose: z.enum(["login", "signup"]).default("login"),
  name: z.string().trim().min(2).max(80).optional().or(z.literal("")),
  email: z.string().trim().email().optional().or(z.literal("")),
  password: z.string().optional().or(z.literal("")),
});

async function findUserByIndianPhone(tenDigit: string) {
  return prisma.user.findFirst({
    where: {
      OR: [
        { phone: tenDigit },
        { phone: `+91${tenDigit}` },
        { phone: `91${tenDigit}` },
        { phone: { endsWith: tenDigit } },
      ],
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    if (!(await rateLimit(`fb-phone:${ip}`, 15, 60_000))) {
      throw new AppError(ErrorCode.RATE_LIMITED, 429, "Too many attempts. Please wait a minute.");
    }

    const url = new URL(req.url);
    const action = url.searchParams.get("action") ?? "verify";

    // Pre-check before sending Firebase SMS (avoids wasting SMS quota on duplicate signups)
    if (action === "check") {
      const body = checkSchema.parse(await readJson(req));
      const tenDigit = normalizeIndianMobile(body.phone);
      if (!tenDigit) {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Please enter a valid 10-digit Indian mobile number.");
      }

      const existing = await findUserByIndianPhone(tenDigit);
      if (body.purpose === "signup" && existing) {
        throw new AppError(
          ErrorCode.CONFLICT,
          409,
          "An account with this mobile number already exists. Please sign in instead."
        );
      }

      return jsonOk({
        ok: true,
        phone: tenDigit,
        isNewUser: !existing,
        needsName: !existing || !existing.name || existing.name.trim().length < 2,
        needsEmail: !existing || existing.email.endsWith("@mobile.happigo.in"),
      });
    }

    // Verify Firebase ID Token & create Happigo session
    const body = verifySchema.parse(await readJson(req));
    const verified = await verifyFirebasePhoneIdToken(body.idToken);
    const { tenDigit } = verified;

    let user = await findUserByIndianPhone(tenDigit);

    if (body.purpose === "signup") {
      if (user) {
        throw new AppError(
          ErrorCode.CONFLICT,
          409,
          "An account with this mobile number already exists. Please sign in."
        );
      }
      if (!body.name || body.name.trim().length < 2) {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Full name is required.");
      }
      if (!body.password) {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Password is required.");
      }
      const policy = passwordPolicy(body.password);
      if (policy) {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, policy);
      }

      let resolvedEmail = `${tenDigit}@mobile.happigo.in`;
      if (body.email) {
        const cleanEmail = body.email.toLowerCase().trim();
        const taken = await prisma.user.findUnique({ where: { email: cleanEmail } });
        if (taken) {
          throw new AppError(
            ErrorCode.CONFLICT,
            409,
            "An account with this email already exists. Leave email blank or sign in with Email."
          );
        }
        resolvedEmail = cleanEmail;
      }

      user = await prisma.user.create({
        data: {
          name: body.name.trim(),
          email: resolvedEmail,
          phone: tenDigit,
          passwordHash: await hashPassword(body.password),
          role: "CUSTOMER",
          status: "ACTIVE",
          emailVerified: new Date(),
          lastLoginAt: new Date(),
        },
      });

      if (!user.email.endsWith("@mobile.happigo.in")) {
        await sendEmail({
          to: user.email,
          subject: "Welcome to Happigo",
          html: brandedHtml("Welcome to Happigo", [
            `Hi ${user.name}, your Happigo account is verified and ready. Discover private 4K theatres, rooftops, and celebration spaces across Vijayawada.`,
          ]),
          type: "welcome",
          userId: user.id,
        }).catch(() => {});
      }
    } else {
      // Login (or seamless first-time registration via Mobile OTP)
      if (!user) {
        if (!body.name || body.name.trim().length < 2) {
          throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Please enter your full name to continue.");
        }
        let resolvedEmail = `${tenDigit}@mobile.happigo.in`;
        if (body.email) {
          const cleanEmail = body.email.toLowerCase().trim();
          const taken = await prisma.user.findUnique({ where: { email: cleanEmail } });
          if (taken) {
            throw new AppError(
              ErrorCode.CONFLICT,
              409,
              "That email is already linked to another account. Please sign in with Email OTP or leave email blank."
            );
          }
          resolvedEmail = cleanEmail;
        }
        user = await prisma.user.create({
          data: {
            name: body.name.trim(),
            email: resolvedEmail,
            phone: tenDigit,
            role: "CUSTOMER",
            status: "ACTIVE",
            emailVerified: new Date(),
            lastLoginAt: new Date(),
          },
        });
      } else {
        if (user.status !== "ACTIVE") {
          throw new AppError(ErrorCode.FORBIDDEN, 403, "This account is currently suspended.");
        }
        const updateData: Record<string, unknown> = {
          lastLoginAt: new Date(),
          phone: user.phone || tenDigit,
        };
        if (body.name && body.name.trim().length >= 2) {
          updateData.name = body.name.trim();
        }
        if (body.email && user.email.endsWith("@mobile.happigo.in")) {
          const cleanEmail = body.email.toLowerCase().trim();
          const taken = await prisma.user.findUnique({ where: { email: cleanEmail } });
          if (!taken) updateData.email = cleanEmail;
        }
        user = await prisma.user.update({
          where: { id: user.id },
          data: updateData,
        });
      }
    }

    await createSession({
      userId: user.id,
      userAgent: req.headers.get("user-agent"),
      ipAddress: ip,
      remember: true,
    });

    return jsonOk({
      ok: true,
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    });
  } catch (error) {
    return jsonError(error);
  }
}
