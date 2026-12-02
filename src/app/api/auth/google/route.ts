import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { issueEmailOtp, consumeEmailOtp } from "@/lib/auth/otp";
import { createSession } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { AppError, ErrorCode } from "@/lib/errors";

export const dynamic = "force-dynamic";

/**
 * Real Google OAuth Initiator:
 * Redirects the user directly to Google's official accounts.google.com consent screen.
 */
export async function GET(req: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return new Response("Google Client ID not configured", { status: 500 });
  }

  const url = new URL(req.url);
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "localhost:3000";
  const protocol = req.headers.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;
  const redirectUri = `${origin}/api/auth/callback/google`;

  const returnTo = url.searchParams.get("returnTo") || "/account";

  const googleUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleUrl.searchParams.set("client_id", clientId);
  googleUrl.searchParams.set("redirect_uri", redirectUri);
  googleUrl.searchParams.set("response_type", "code");
  googleUrl.searchParams.set("scope", "openid email profile");
  googleUrl.searchParams.set("access_type", "online");
  googleUrl.searchParams.set("prompt", "select_account");
  googleUrl.searchParams.set("state", encodeURIComponent(returnTo));

  return Response.redirect(googleUrl.toString(), 302);
}

const checkSchema = z.object({
  email: z.string().email(),
});

const requestOtpSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).optional(),
  phone: z.string().min(10).optional(),
  isNewUser: z.boolean(),
});

const verifyOtpSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6),
  name: z.string().min(2).optional(),
  phone: z.string().min(10).optional(),
  isNewUser: z.boolean(),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    if (!(await rateLimit(`google_auth:${ip}`, 15, 60_000))) {
      throw new AppError(ErrorCode.RATE_LIMITED, 429);
    }

    const url = new URL(req.url);
    const action = url.searchParams.get("action") ?? "check";

    // 1. Check if user exists
    if (action === "check") {
      const body = checkSchema.parse(await readJson(req));
      const email = body.email.toLowerCase().trim();
      const existing = await prisma.user.findUnique({
        where: { email },
        select: { id: true, name: true, phone: true, role: true, status: true },
      });

      if (existing) {
        if (existing.status !== "ACTIVE") {
          throw new Error("This account is currently suspended. Please contact support.");
        }
        if (existing.role === "PLATFORM_ADMIN" || existing.role === "VENUE_OWNER") {
          throw new Error("Staff & Admin accounts must use their dedicated portals.");
        }
        return jsonOk({
          ok: true,
          isNewUser: false,
          name: existing.name,
          phone: existing.phone ? `••••••${existing.phone.slice(-4)}` : null,
        });
      }

      return jsonOk({
        ok: true,
        isNewUser: true,
        defaultName: email.split("@")[0].replace(/[._]/g, " "),
      });
    }

    // 2. Request OTP
    if (action === "request-otp") {
      const body = requestOtpSchema.parse(await readJson(req));
      const email = body.email.toLowerCase().trim();
      const user = await prisma.user.findUnique({ where: { email } });

      const code = await issueEmailOtp(email, "google-login", user?.id);

      return jsonOk({
        ok: true,
        sent: true,
        email,
        demoCode: process.env.NODE_ENV !== "production" ? code : undefined,
      });
    }

    // 3. Verify OTP & Log In / Sign Up
    if (action === "verify-otp") {
      const body = verifyOtpSchema.parse(await readJson(req));
      const email = body.email.toLowerCase().trim();

      await consumeEmailOtp(email, "google-login", body.code);

      let user = await prisma.user.findUnique({ where: { email } });

      if (body.isNewUser || !user) {
        if (!body.name || !body.phone) {
          throw new Error("Full name and mobile phone number are required for new customer sign-up.");
        }

        user = await prisma.user.upsert({
          where: { email },
          update: {
            name: body.name,
            phone: body.phone,
            emailVerified: new Date(),
            lastLoginAt: new Date(),
          },
          create: {
            email,
            name: body.name,
            phone: body.phone,
            role: "CUSTOMER",
            status: "ACTIVE",
            emailVerified: new Date(),
            lastLoginAt: new Date(),
          },
        });
      } else {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            lastLoginAt: new Date(),
            emailVerified: user.emailVerified ?? new Date(),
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
        role: user.role,
      });
    }

    throw new AppError(ErrorCode.INVALID_REQUEST, 400);
  } catch (error) {
    return jsonError(error);
  }
}
