import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth/session";
import { issueEmailOtp, consumeEmailOtp } from "@/lib/auth/otp";
import { hashPassword, passwordPolicy, verifyPassword } from "@/lib/auth/password";
import { brandedHtml, sendEmail } from "@/lib/email/send";
import { writeAudit } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";
import { AppError, ErrorCode } from "@/lib/errors";

const OTP_PURPOSE = "admin_password_change";

const requestOtpSchema = z.object({
  action: z.literal("REQUEST_OTP"),
});

const confirmChangeSchema = z.object({
  action: z.literal("CONFIRM_CHANGE"),
  code: z.string().trim().regex(/^\d{6}$/, "Please enter the 6-digit OTP sent to your email."),
  newPassword: z.string().min(1, "New password is required."),
  confirmPassword: z.string().min(1, "Please confirm your new password."),
});

const bodySchema = z.discriminatedUnion("action", [requestOtpSchema, confirmChangeSchema]);

export async function POST(req: Request) {
  try {
    const admin = await requireRole(["PLATFORM_ADMIN"], { allowPasswordChange: true });
    const body = bodySchema.parse(await readJson(req));

    if (body.action === "REQUEST_OTP") {
      if (!(await rateLimit(`admin-pwd-otp:${admin.id}`, 6, 10 * 60_000))) {
        throw new AppError(
          ErrorCode.RATE_LIMITED,
          429,
          "Too many OTP requests. Please wait a few minutes before requesting another code."
        );
      }

      const code = await issueEmailOtp(admin.email, OTP_PURPOSE, admin.id);
      const emailRes = await sendEmail({
        to: admin.email,
        subject: `${code} is your Happigo Admin security OTP`,
        html: brandedHtml("Happigo Admin Security Verification", [
          `Hello ${admin.name},`,
          `Use this 6-digit verification code to authorize your Happigo Admin password update:`,
          `<div style="margin:14px 0;padding:14px 20px;background:#FFF7ED;border:1px solid #FED7AA;border-radius:12px;display:inline-block"><strong style="font-size:28px;letter-spacing:8px;color:#FF6A00">${code}</strong></div>`,
          `This OTP expires in <strong>10 minutes</strong> and can only be used once. If you did not initiate this change, do not share this code and review your admin portal immediately.`,
        ]),
        type: "admin_password_otp",
        userId: admin.id,
      });

      if (!emailRes.skipped && !emailRes.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              code: "EMAIL_FAILED",
              message: "Could not deliver the OTP email right now. Please try again in a moment.",
            },
          },
          { status: 502 }
        );
      }

      return NextResponse.json(
        {
          ok: true,
          sent: true,
          email: admin.email,
          ...(emailRes.skipped && process.env.NODE_ENV !== "production" ? { devCode: code } : {}),
        },
        { status: 200 }
      );
    }

    // CONFIRM_CHANGE
    if (body.newPassword !== body.confirmPassword) {
      return NextResponse.json(
        {
          ok: false,
          error: { code: "INVALID_REQUEST", message: "New password and confirmation do not match." },
        },
        { status: 400 }
      );
    }

    const policyErr = passwordPolicy(body.newPassword);
    if (policyErr) {
      return NextResponse.json(
        { ok: false, error: { code: "INVALID_REQUEST", message: policyErr } },
        { status: 400 }
      );
    }

    const dbUser = await prisma.user.findUnique({ where: { id: admin.id } });
    if (!dbUser) {
      throw new AppError(ErrorCode.UNAUTHORIZED, 401);
    }

    if (dbUser.passwordHash && (await verifyPassword(body.newPassword, dbUser.passwordHash))) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "INVALID_REQUEST",
            message: "Your new password must be different from your current temporary password.",
          },
        },
        { status: 400 }
      );
    }

    try {
      await consumeEmailOtp(admin.email, OTP_PURPOSE, body.code);
    } catch (err) {
      if (err instanceof AppError && err.code === ErrorCode.RATE_LIMITED) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              code: "RATE_LIMITED",
              message: "Too many wrong OTP attempts. Please request a fresh 6-digit OTP.",
            },
          },
          { status: 429 }
        );
      }
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "INVALID_OTP",
            message: "Invalid or expired 6-digit OTP. Please check your email or request a new code.",
          },
        },
        { status: 400 }
      );
    }

    const newHash = await hashPassword(body.newPassword);

    await prisma.user.update({
      where: { id: admin.id },
      data: {
        passwordHash: newHash,
        mustChangePassword: false,
        emailVerified: dbUser.emailVerified ?? new Date(),
      },
    });

    await writeAudit({
      actorId: admin.id,
      action: "ADMIN_PASSWORD_CHANGED",
      entityType: "USER",
      entityId: admin.id,
      metadata: { email: admin.email, firstLoginSetup: dbUser.mustChangePassword },
    });

    // Fire-and-forget confirmation email
    await sendEmail({
      to: admin.email,
      subject: "Your Happigo Admin password was updated",
      html: brandedHtml("Admin Password Updated", [
        `Hello ${admin.name},`,
        `Your password for the <strong>Happigo Platform Administration</strong> portal (<code>admin.happigo.in</code>) was successfully updated using Email OTP verification.`,
        `You now have full access to the Happigo Command Center.`,
      ]),
      type: "admin_password_changed",
      userId: admin.id,
    }).catch(() => {});

    return NextResponse.json(
      { ok: true, message: "Password updated successfully. Unlocking Happigo Command Center." },
      { status: 200 }
    );
  } catch (error) {
    return jsonError(error);
  }
}
