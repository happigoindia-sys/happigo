import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "localhost:3000";
  const protocol = req.headers.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;

  const returnTo = state ? decodeURIComponent(state) : "/account";

  if (error || !code) {
    console.error("Google OAuth error or missing code:", error);
    return Response.redirect(`${origin}/login?error=google_auth_failed`, 302);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.error("Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET in environment");
    return Response.redirect(`${origin}/login?error=google_not_configured`, 302);
  }

  const redirectUri = `${origin}/api/auth/callback/google`;

  try {
    // 1. Exchange authorization code for tokens
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      const errBody = await tokenRes.text();
      console.error("Failed to exchange Google OAuth code:", errBody);
      return Response.redirect(`${origin}/login?error=token_exchange_failed`, 302);
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;

    // 2. Fetch verified profile from Google UserInfo endpoint
    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!profileRes.ok) {
      console.error("Failed to fetch Google profile");
      return Response.redirect(`${origin}/login?error=profile_fetch_failed`, 302);
    }

    const profile: {
      sub: string;
      email: string;
      name?: string;
      picture?: string;
      email_verified?: boolean;
    } = await profileRes.json();

    if (!profile.email) {
      return Response.redirect(`${origin}/login?error=no_email_provided`, 302);
    }

    const email = profile.email.toLowerCase().trim();
    const name = profile.name || email.split("@")[0].replace(/[._]/g, " ");

    // 3. Upsert user in database
    let user = await prisma.user.findUnique({
      where: { email },
    });

    let isFirstTimeSetup = false;

    if (user) {
      if (user.status !== "ACTIVE") {
        return Response.redirect(`${origin}/login?error=account_suspended`, 302);
      }

      isFirstTimeSetup = !user.phone || !user.emailVerified;

      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          lastLoginAt: new Date(),
          imageUrl: user.imageUrl ?? profile.picture,
        },
      });
    } else {
      isFirstTimeSetup = true;
      user = await prisma.user.create({
        data: {
          email,
          name,
          imageUrl: profile.picture,
          role: "CUSTOMER",
          status: "ACTIVE",
          emailVerified: null,
          lastLoginAt: new Date(),
        },
      });
    }

    // 4. Create secure HTTP-only session cookie
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    const userAgent = req.headers.get("user-agent");

    await createSession({
      userId: user.id,
      userAgent,
      ipAddress: ip,
      remember: true,
    });

    // 5. Redirect first-time Google users to complete Name, Mobile & OTP verification
    const baseDest = returnTo.startsWith("/") ? returnTo : "/account";
    const destination = isFirstTimeSetup ? "/account?setup=1" : baseDest;
    return Response.redirect(`${origin}${destination}`, 302);
  } catch (err: any) {
    console.error("Unexpected error during Google OAuth callback:", err);
    return Response.redirect(`${origin}/login?error=internal_auth_error`, 302);
  }
}
