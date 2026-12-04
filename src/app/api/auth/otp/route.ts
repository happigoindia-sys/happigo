import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { issueEmailOtp, consumeEmailOtp } from "@/lib/auth/otp";
import { createSession } from "@/lib/auth/session";
import { brandedHtml, sendEmail } from "@/lib/email/send";
import { sendSmsOtp } from "@/lib/sms/send";
import { rateLimit } from "@/lib/rate-limit";
import { AppError, ErrorCode } from "@/lib/errors";

const requestSchema = z.object({
  email: z.string().email(),
  phone: z.string().trim().min(8).max(20).optional(),
  purpose: z.enum(["login", "signup", "verify_profile"]).default("login"),
});

const verifySchema = z.object({
  email: z.string().email(),
  code: z.string().trim().length(6),
  purpose: z.enum(["login", "signup", "verify_profile"]).default("login"),
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().min(8).max(20).optional(),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    if (!(await rateLimit(`otp:${ip}`, 10, 60_000))) {
      throw new AppError(ErrorCode.RATE_LIMITED, 429);
    }

    const url = new URL(req.url);
    const action = url.searchParams.get("action") ?? "request";

    if (action === "request") {
      const body = requestSchema.parse(await readJson(req));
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

      // Also deliver OTP via Fast2SMS SMS if mobile number is known (best-effort, non-blocking)
      const targetPhone = body.phone || existing?.phone;
      let smsSent = false;
      if (targetPhone && process.env.FAST2SMS_API_KEY) {
        const smsRes = await sendSmsOtp(targetPhone, code).catch(() => ({ ok: false }));
        smsSent = Boolean(smsRes.ok);
      }

      const isNewUser = !existing;
      const needsName = !existing || !existing.name || existing.name === email.split("@")[0];
      const needsPhone = !existing || !existing.phone;

      return jsonOk({
        sent: true,
        smsSent,
        isNewUser,
        needsName,
        needsPhone,
        ...(emailRes.skipped && process.env.NODE_ENV !== "production" ? { devCode: code } : {}),
      });
    }

    // Verify OTP
    const body = verifySchema.parse(await readJson(req));
    const email = body.email.toLowerCase().trim();
    const otp = await consumeEmailOtp(email, body.purpose, body.code);

    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      if (!body.name || body.name.trim().length < 2) {
        throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Please enter your full name to continue.");
      }
      user = await prisma.user.create({
        data: {
          email,
          name: body.name.trim(),
          phone: body.phone?.trim() || null,
          role: "CUSTOMER",
          status: "ACTIVE",
          emailVerified: new Date(),
          lastLoginAt: new Date(),
        },
      });
    } else {
      if (user.status !== "ACTIVE") {
        throw new AppError(ErrorCode.FORBIDDEN, 403);
      }
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerified: new Date(),
          lastLoginAt: new Date(),
          ...(body.name ? { name: body.name.trim() } : {}),
          ...(body.phone ? { phone: body.phone.trim() } : {}),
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
