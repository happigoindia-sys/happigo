import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { createSession } from "@/lib/auth/session";
import { hashPassword, passwordPolicy } from "@/lib/auth/password";
import { consumeEmailOtp } from "@/lib/auth/otp";
import { normalizeIndianMobile } from "@/lib/whatsapp/send";
import { rateLimit } from "@/lib/rate-limit";
import { AppError, ErrorCode } from "@/lib/errors";
import { brandedHtml, sendEmail } from "@/lib/email/send";

const registerSchema = z.object({
  channel: z.enum(["email", "phone"]).default("email"),
  name: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email().optional().or(z.literal("")),
  password: z.string().min(10, "Password must be at least 10 characters"),
  phone: z.string().trim().min(8).max(20).optional().or(z.literal("")),
  otpCode: z.string().trim().length(6, "Please enter the 6-digit verification OTP"),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    if (!(await rateLimit(`register:${ip}`, 8, 60_000))) {
      throw new AppError(ErrorCode.RATE_LIMITED, 429);
    }

    const body = registerSchema.parse(await readJson(req));

    const policy = passwordPolicy(body.password);
    if (policy) throw new AppError(ErrorCode.INVALID_REQUEST, 400, policy);

    const cleanPhone = body.phone ? normalizeIndianMobile(body.phone) || body.phone.trim() : null;
    const rawEmail = body.email ? body.email.toLowerCase().trim() : "";

    let resolvedEmail = rawEmail;

    if (body.channel === "phone") {
      if (!body.phone) {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Mobile number is required for Mobile OTP signup.");
      }
      const tenDigit = normalizeIndianMobile(body.phone);
      if (!tenDigit) {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Please enter a valid 10-digit Indian mobile number.");
      }

      const existingPhone = await prisma.user.findFirst({
        where: {
          OR: [
            { phone: tenDigit },
            { phone: `+91${tenDigit}` },
            { phone: `91${tenDigit}` },
            { phone: { endsWith: tenDigit } },
          ],
        },
      });
      if (existingPhone) {
        throw new AppError(
          ErrorCode.CONFLICT,
          409,
          "An account with this mobile number already exists. Please sign in."
        );
      }

      if (resolvedEmail) {
        const existingEmail = await prisma.user.findUnique({ where: { email: resolvedEmail } });
        if (existingEmail) {
          throw new AppError(ErrorCode.CONFLICT, 409, "An account with this email already exists. Please sign in.");
        }
      } else {
        resolvedEmail = `${tenDigit}@mobile.happigo.in`;
      }

      try {
        await consumeEmailOtp(`phone:${tenDigit}`, "signup", body.otpCode);
      } catch {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Invalid or expired 6-digit SMS OTP.");
      }
    } else {
      if (!resolvedEmail) {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Email address is required for Email OTP signup.");
      }
      const existing = await prisma.user.findUnique({ where: { email: resolvedEmail } });
      if (existing) {
        throw new AppError(ErrorCode.CONFLICT, 409, "An account with this email already exists. Please sign in.");
      }
      try {
        await consumeEmailOtp(resolvedEmail, "signup", body.otpCode);
      } catch {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Invalid or expired 6-digit Email OTP.");
      }
    }

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: resolvedEmail,
        phone: cleanPhone,
        passwordHash: await hashPassword(body.password),
        role: "CUSTOMER",
        emailVerified: new Date(),
        lastLoginAt: new Date(),
      },
    });

    await createSession({
      userId: user.id,
      userAgent: req.headers.get("user-agent"),
      ipAddress: ip,
      remember: true,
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

    return jsonOk(
      { ok: true, id: user.id, name: user.name, email: user.email, phone: user.phone },
      201
    );
  } catch (error) {
    return jsonError(error);
  }
}
