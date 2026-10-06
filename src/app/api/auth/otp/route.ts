import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { issueEmailOtp, consumeEmailOtp } from "@/lib/auth/otp";
import { createSession } from "@/lib/auth/session";
import { brandedHtml, sendEmail } from "@/lib/email/send";
import { rateLimit } from "@/lib/rate-limit";
import { AppError, ErrorCode } from "@/lib/errors";

const requestSchema = z.object({ email: z.string().email() });
const verifySchema = z.object({ email: z.string().email(), code: z.string().length(6) });

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    if (!(await rateLimit(`otp:${ip}`, 8, 60_000))) throw new AppError(ErrorCode.RATE_LIMITED, 429);
    const url = new URL(req.url);
    const action = url.searchParams.get("action") ?? "request";
    if (action === "request") {
      const body = requestSchema.parse(await readJson(req));
      const email = body.email.toLowerCase();
      let user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        user = await prisma.user.create({
          data: { email, name: email.split("@")[0], role: "CUSTOMER" },
        });
      }
      const code = await issueEmailOtp(email, "login", user.id);
      await sendEmail({
        to: email,
        subject: "Your Party Venue sign-in code",
        html: brandedHtml("Your one-time code", [`Use ${code} to sign in. It expires in 10 minutes.`]),
        type: "otp",
        userId: user.id,
      });
      return jsonOk({ sent: true });
    }
    const body = verifySchema.parse(await readJson(req));
    const otp = await consumeEmailOtp(body.email.toLowerCase(), "login", body.code);
    const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (!user) throw new AppError(ErrorCode.UNAUTHORIZED, 401);
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date(), lastLoginAt: new Date() },
    });
    await createSession({
      userId: user.id,
      userAgent: req.headers.get("user-agent"),
      ipAddress: ip,
    });
    return jsonOk({ id: user.id, role: user.role, name: user.name, email: user.email, otpId: otp.id });
  } catch (error) {
    return jsonError(error);
  }
}
