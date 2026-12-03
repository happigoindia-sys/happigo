import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, readJson } from "@/lib/api";
import { createSession } from "@/lib/auth/session";
import { verifyPassword } from "@/lib/auth/password";
import { rateLimit } from "@/lib/rate-limit";
import { AppError, ErrorCode } from "@/lib/errors";

const schema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  remember: z.boolean().optional(),
  portal: z.enum(["customer", "owner", "admin"]).optional(),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    if (!(await rateLimit(`login:${ip}`, 15, 60_000))) {
      throw new AppError(ErrorCode.RATE_LIMITED, 429);
    }

    const body = schema.parse(await readJson(req));
    const email = body.email.toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user?.passwordHash || !(await verifyPassword(body.password, user.passwordHash))) {
      return NextResponse.json(
        { ok: false, error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password." } },
        { status: 401 }
      );
    }

    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        { ok: false, error: { code: "FORBIDDEN", message: "This account is currently inactive." } },
        { status: 403 }
      );
    }

    // Strict Role-to-Portal enforcement
    if (body.portal === "customer") {
      if (user.role === "PLATFORM_ADMIN") {
        return NextResponse.json(
          { ok: false, error: { code: "FORBIDDEN", message: "Admin accounts must sign in at admin.happigo.in." } },
          { status: 403 }
        );
      }
      if (user.role === "VENUE_OWNER" || user.role === "VENUE_STAFF") {
        return NextResponse.json(
          { ok: false, error: { code: "FORBIDDEN", message: "Venue partners must sign in at venue.happigo.in." } },
          { status: 403 }
        );
      }
    } else if (body.portal === "owner") {
      if (user.role !== "VENUE_OWNER" && user.role !== "VENUE_STAFF" && user.role !== "PLATFORM_ADMIN") {
        return NextResponse.json(
          { ok: false, error: { code: "FORBIDDEN", message: "Access denied. Registered venue partner account required." } },
          { status: 403 }
        );
      }
    } else if (body.portal === "admin") {
      if (user.role !== "PLATFORM_ADMIN") {
        return NextResponse.json(
          { ok: false, error: { code: "FORBIDDEN", message: "Access denied. Platform administrator account required." } },
          { status: 403 }
        );
      }
    }

    await createSession({
      userId: user.id,
      userAgent: req.headers.get("user-agent"),
      ipAddress: ip,
      remember: body.remember ?? true,
    });

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

    const payload = {
      id: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
      mustChangePassword: user.mustChangePassword,
    };
    return NextResponse.json({ ok: true, ...payload, data: payload }, { status: 200 });
  } catch (error) {
    return jsonError(error);
  }
}
