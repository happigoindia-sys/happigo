import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import type { UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { AppError, ErrorCode } from "@/lib/errors";

const COOKIE = "pv_session";

function secret() {
  return new TextEncoder().encode(getEnv().AUTH_SECRET);
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(input: {
  userId: string;
  userAgent?: string | null;
  ipAddress?: string | null;
  remember?: boolean;
}) {
  const raw = randomBytes(32).toString("hex");
  const days = input.remember ? 30 : 7;
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const session = await prisma.session.create({
    data: {
      userId: input.userId,
      tokenHash: hashToken(raw),
      expiresAt,
      userAgent: input.userAgent ?? undefined,
      ipAddress: input.ipAddress ?? undefined,
    },
  });
  const jwt = await new SignJWT({ sid: session.id })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(input.userId)
    .setExpirationTime(expiresAt)
    .sign(secret());
  const jar = await cookies();
  jar.set(COOKIE, jwt, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  return session;
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  jar.delete(COOKIE);
  if (!token) return;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (typeof payload.sid === "string") {
      await prisma.session.deleteMany({ where: { id: payload.sid } });
    }
  } catch {
    /* ignore */
  }
}

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: string;
  mustChangePassword: boolean;
};

export async function getCurrentUser(): Promise<AuthUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const sid = typeof payload.sid === "string" ? payload.sid : null;
    const userId = typeof payload.sub === "string" ? payload.sub : null;
    if (!sid || !userId) return null;
    const session = await prisma.session.findUnique({
      where: { id: sid },
      include: { user: true },
    });
    if (!session || session.userId !== userId || session.expiresAt < new Date()) {
      return null;
    }
    if (session.user.status !== "ACTIVE") return null;
    return {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
      status: session.user.status,
      mustChangePassword: session.user.mustChangePassword,
    };
  } catch {
    return null;
  }
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new AppError(ErrorCode.UNAUTHORIZED, 401);
  return user;
}

export async function requireRole(roles: UserRole[], opts?: { allowPasswordChange?: boolean }) {
  const user = await requireUser();
  if (!roles.includes(user.role)) throw new AppError(ErrorCode.FORBIDDEN, 403);
  if (user.role === "PLATFORM_ADMIN" && user.mustChangePassword && !opts?.allowPasswordChange) {
    throw new AppError(
      ErrorCode.FORBIDDEN,
      403,
      "Please complete first-time OTP verification and set a new password before performing admin actions."
    );
  }
  return user;
}
