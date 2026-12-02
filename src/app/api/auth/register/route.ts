import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { createSession } from "@/lib/auth/session";
import { hashPassword, passwordPolicy } from "@/lib/auth/password";
import { consumeEmailOtp } from "@/lib/auth/otp";
import { rateLimit } from "@/lib/rate-limit";
import { AppError, ErrorCode } from "@/lib/errors";
import { brandedHtml, sendEmail } from "@/lib/email/send";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name is required"),
  email: z.string().email(),
  password: z.string().min(10, "Password must be at least 10 characters"),
  phone: z.string().trim().min(8).max(20).optional(),
  otpCode: z.string().trim().length(6, "Please enter the 6-digit OTP sent to your email"),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    if (!(await rateLimit(`register:${ip}`, 8, 60_000))) {
      throw new AppError(ErrorCode.RATE_LIMITED, 429);
    }

    const body = registerSchema.parse(await readJson(req));
    const email = body.email.toLowerCase().trim();

    const policy = passwordPolicy(body.password);
    if (policy) throw new AppError(ErrorCode.INVALID_REQUEST, 400, policy);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new AppError(ErrorCode.CONFLICT, 409);

    // Require valid 6-digit OTP verification for every new customer registration
    await consumeEmailOtp(email, "signup", body.otpCode);

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email,
        phone: body.phone || null,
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

    await sendEmail({
      to: user.email,
      subject: "Welcome to Happigo",
      html: brandedHtml("Welcome to Happigo", [
        `Hi ${user.name}, your Happigo account is verified and ready. Discover private 4K theatres, rooftops, and celebration spaces across Vijayawada.`,
      ]),
      type: "welcome",
      userId: user.id,
    }).catch(() => {});

    return jsonOk(
      { ok: true, id: user.id, name: user.name, email: user.email, phone: user.phone },
      201
    );
  } catch (error) {
    return jsonError(error);
  }
}
