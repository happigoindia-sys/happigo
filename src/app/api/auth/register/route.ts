import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { createSession } from "@/lib/auth/session";
import { hashPassword, passwordPolicy, verifyPassword } from "@/lib/auth/password";
import { rateLimit } from "@/lib/rate-limit";
import { AppError, ErrorCode } from "@/lib/errors";
import { brandedHtml, sendEmail } from "@/lib/email/send";
import { UserRole } from "@prisma/client";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(10),
  phone: z.string().min(8).optional(),
  role: z.enum(["CUSTOMER", "VENUE_OWNER"]).default("CUSTOMER"),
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
    const existing = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (existing) throw new AppError(ErrorCode.CONFLICT, 409);
    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email.toLowerCase(),
        phone: body.phone,
        passwordHash: await hashPassword(body.password),
        role: body.role as UserRole,
      },
    });
    await createSession({
      userId: user.id,
      userAgent: req.headers.get("user-agent"),
      ipAddress: ip,
    });
    await sendEmail({
      to: user.email,
      subject: "Welcome to Party Venue",
      html: brandedHtml("Welcome to Party Venue", [
        `Hi ${user.name}, your account is ready. Discover celebration spaces across Vijayawada.`,
      ]),
      type: "welcome",
      userId: user.id,
    });
    return jsonOk({ id: user.id, role: user.role, name: user.name, email: user.email }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
