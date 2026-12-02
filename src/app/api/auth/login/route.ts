import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { createSession } from "@/lib/auth/session";
import { verifyPassword } from "@/lib/auth/password";
import { rateLimit } from "@/lib/rate-limit";
import { AppError, ErrorCode } from "@/lib/errors";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  remember: z.boolean().optional(),
  portal: z.enum(["customer", "owner", "admin"]).optional(),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    if (!(await rateLimit(`login:${ip}`, 12, 60_000))) {
      throw new AppError(ErrorCode.RATE_LIMITED, 429);
    }
    const body = schema.parse(await readJson(req));
    const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (!user?.passwordHash || !(await verifyPassword(body.password, user.passwordHash))) {
      throw new AppError(ErrorCode.UNAUTHORIZED, 401);
    }
    if (user.status !== "ACTIVE") throw new AppError(ErrorCode.FORBIDDEN, 403);

    // Strict Role-to-Portal enforcement
    if (body.portal === "customer") {
      if (user.role === "PLATFORM_ADMIN") {
        throw new Error("Admin accounts must use the dedicated Admin Portal.");
      }
      if (user.role === "VENUE_OWNER" || user.role === "VENUE_STAFF") {
        throw new Error("Venue Partners must sign in through the Partner Portal.");
      }
    } else if (body.portal === "owner") {
      if (user.role !== "VENUE_OWNER" && user.role !== "VENUE_STAFF") {
        throw new Error("Access denied. This portal is strictly for registered venue owners.");
      }
    } else if (body.portal === "admin") {
      if (user.role !== "PLATFORM_ADMIN") {
        throw new Error("Access denied. Administrative privileges required.");
      }
    }

    await createSession({
      userId: user.id,
      userAgent: req.headers.get("user-agent"),
      ipAddress: ip,
      remember: body.remember,
    });
    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return jsonOk({ id: user.id, role: user.role, name: user.name, email: user.email });
  } catch (error) {
    return jsonError(error);
  }
}
