import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { issueEmailOtp, consumeEmailOtp } from "@/lib/auth/otp";
import { createSession } from "@/lib/auth/session";
import { brandedHtml, sendEmail } from "@/lib/email/send";
import { sendSmsOtp } from "@/lib/sms/send";
import { normalizeIndianMobile } from "@/lib/whatsapp/send";
import { rateLimit } from "@/lib/rate-limit";
import { AppError, ErrorCode } from "@/lib/errors";

const requestSchema = z.object({
  channel: z.enum(["email", "phone"]).default("email"),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().min(8).max(20).optional(),
  purpose: z.enum(["login", "signup", "verify_profile"]).default("login"),
});

const verifySchema = z.object({
  channel: z.enum(["email", "phone"]).default("email"),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().min(8).max(20).optional(),
  code: z.string().trim().length(6, "Please enter the 6-digit OTP."),
  purpose: z.enum(["login", "signup", "verify_profile"]).default("login"),
  name: z.string().trim().min(2).max(80).optional(),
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
    if (!(await rateLimit(`otp:${ip}`, 10, 60_000))) {
      throw new AppError(ErrorCode.RATE_LIMITED, 429, "Too many OTP attempts. Please wait a minute.");
    }

    const url = new URL(req.url);
    const action = url.searchParams.get("action") ?? "request";

    // =========================================================
    // ACTION 1: REQUEST 6-DIGIT OTP (EMAIL OR MOBILE NUMBER)
    // =========================================================
    if (action === "request") {
      const body = requestSchema.parse(await readJson(req));

      // --- MOBILE SMS OTP CHANNEL ---
      if (body.channel === "phone") {
        if (!body.phone) {
          throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Please enter a valid 10-digit Indian mobile number.");
        }
        const tenDigit = normalizeIndianMobile(body.phone);
        if (!tenDigit) {
          throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Please enter a valid 10-digit Indian mobile number.");
        }

        const existing = await findUserByIndianPhone(tenDigit);
        if (body.purpose === "signup" && existing) {
          throw new AppError(
            ErrorCode.CONFLICT,
            409,
            "An account with this mobile number already exists. Please sign in."
          );
        }

        const otpKey = `phone:${tenDigit}`;
        const code = await issueEmailOtp(otpKey, body.purpose, existing?.id);
        const smsRes = await sendSmsOtp(tenDigit, code);

        if (!smsRes.ok) {
          // In local dev without Fast2SMS configured, still expose devCode; in prod surface a clean actionable message
          if (process.env.NODE_ENV !== "production" && !process.env.FAST2SMS_API_KEY) {
            return jsonOk({
              sent: true,
              channel: "phone",
              phone: tenDigit,
              isNewUser: !existing,
              needsName: !existing || !existing.name,
              needsEmail: !existing || existing.email.endsWith("@mobile.happigo.in"),
              devCode: code,
            });
          }
          const customerFriendlyMsg =
            smsRes.statusCode === 996
              ? "Mobile SMS OTP is awaiting Fast2SMS website verification. Please use Email OTP or Google Sign-In for instant access."
              : smsRes.error || "Could not send SMS OTP right now. Please try Email OTP instead.";
          throw new AppError(ErrorCode.INVALID_REQUEST, 502, customerFriendlyMsg);
        }

        const isNewUser = !existing;
        const needsName = !existing || !existing.name || existing.name.trim().length < 2;
        const needsEmail = !existing || existing.email.endsWith("@mobile.happigo.in");

        return jsonOk({
          sent: true,
          channel: "phone",
          phone: tenDigit,
          isNewUser,
          needsName,
          needsEmail,
        });
      }

      // --- EMAIL OTP CHANNEL ---
      if (!body.email) {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Please enter a valid email address.");
      }
      const email = body.email.toLowerCase().trim();
      const existing = await prisma.user.findUnique({ where: { email } });

      if (body.purpose === "signup" && existing) {
        throw new AppError(ErrorCode.CONFLICT, 409, "An account with this email already exists. Please sign in.");
      }

      const code = await issueEmailOtp(email, body.purpose, existing?.id);
      const emailRes = await sendEmail({
        to: email,
        subject: `${code} is your Happigo verification code`,
        html: brandedHtml("Your Happigo verification code", [
          `Use the 6-digit code below to verify your email address:`,
          `<strong style="font-size:28px;letter-spacing:6px;color:#FF6A00;display:inline-block;padding:8px 0">${code}</strong>`,
          `This code expires in 10 minutes. If you did not request this, you can safely ignore this email.`,
        ]),
        type: "otp",
        userId: existing?.id,
      });

      const isNewUser = !existing;
      const needsName = !existing || !existing.name || existing.name === email.split("@")[0];
      const needsPhone = !existing || !existing.phone;

      return jsonOk({
        sent: true,
        channel: "email",
        isNewUser,
        needsName,
        needsPhone,
        ...(emailRes.skipped && process.env.NODE_ENV !== "production" ? { devCode: code } : {}),
      });
    }

    // =========================================================
    // ACTION 2: VERIFY 6-DIGIT OTP (EMAIL OR MOBILE NUMBER)
    // =========================================================
    const body = verifySchema.parse(await readJson(req));

    // --- VERIFY MOBILE SMS OTP ---
    if (body.channel === "phone") {
      if (!body.phone) {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Mobile number is required.");
      }
      const tenDigit = normalizeIndianMobile(body.phone);
      if (!tenDigit) {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Please enter a valid 10-digit Indian mobile number.");
      }

      const otpKey = `phone:${tenDigit}`;
      let otp;
      try {
        otp = await consumeEmailOtp(otpKey, body.purpose, body.code);
      } catch (err) {
        if (err instanceof AppError && err.code === ErrorCode.RATE_LIMITED) {
          throw new AppError(ErrorCode.RATE_LIMITED, 429, "Too many wrong OTP attempts. Please request a fresh OTP.");
        }
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Invalid or expired 6-digit SMS OTP.");
      }

      let user = await findUserByIndianPhone(tenDigit);

      if (!user) {
        if (!body.name || body.name.trim().length < 2) {
          throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Please enter your full name to continue.");
        }

        let resolvedEmail = `${tenDigit}@mobile.happigo.in`;
        if (body.email) {
          const cleanEmail = body.email.toLowerCase().trim();
          const emailTaken = await prisma.user.findUnique({ where: { email: cleanEmail } });
          if (emailTaken) {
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
            email: resolvedEmail,
            name: body.name.trim(),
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
          const emailTaken = await prisma.user.findUnique({ where: { email: cleanEmail } });
          if (!emailTaken) {
            updateData.email = cleanEmail;
          }
        }
        user = await prisma.user.update({
          where: { id: user.id },
          data: updateData,
        });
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
        otpId: otp.id,
      });
    }

    // --- VERIFY EMAIL OTP ---
    if (!body.email) {
      throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Email address is required.");
    }
    const email = body.email.toLowerCase().trim();
    let otp;
    try {
      otp = await consumeEmailOtp(email, body.purpose, body.code);
    } catch (err) {
      if (err instanceof AppError && err.code === ErrorCode.RATE_LIMITED) {
        throw new AppError(ErrorCode.RATE_LIMITED, 429, "Too many wrong OTP attempts. Please request a fresh OTP.");
      }
      throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Invalid or expired 6-digit Email OTP.");
    }

    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      if (!body.name || body.name.trim().length < 2) {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Please enter your full name to continue.");
      }
      user = await prisma.user.create({
        data: {
          email,
          name: body.name.trim(),
          phone: body.phone ? normalizeIndianMobile(body.phone) || body.phone.trim() : null,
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
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerified: new Date(),
          lastLoginAt: new Date(),
          ...(body.name ? { name: body.name.trim() } : {}),
          ...(body.phone ? { phone: normalizeIndianMobile(body.phone) || body.phone.trim() } : {}),
        },
      });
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
      otpId: otp.id,
    });
  } catch (error) {
    return jsonError(error);
  }
}
