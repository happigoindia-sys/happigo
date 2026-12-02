import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Multi-subdomain routing for Happigo:
 * - admin.<domain>  -> serves Platform Admin (/admin/*)
 * - venue.<domain>  -> serves Venue Partner Portal (/owner/*)
 * - <domain> / www  -> Customer Marketplace ONLY (in production, redirects /admin & /owner to their dedicated subdomains)
 *
 * On localhost (e.g. localhost:3000), direct /admin and /owner paths remain accessible for local testing,
 * while admin.localhost:3000 and venue.localhost:3000 also work automatically.
 */
export function proxy(request: NextRequest) {
  const hostHeader = request.headers.get("host") || "";
  const host = hostHeader.toLowerCase().split(":")[0];
  const { pathname } = request.nextUrl;

  // Never rewrite API, Next internals, or static asset files
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const isLocalhost = host === "localhost" || host === "127.0.0.1";
  const isVercelPreview = host.endsWith(".vercel.app");
  const isAdminSubdomain = host.startsWith("admin.");
  const isVenueSubdomain = host.startsWith("venue.");

  // 1. admin.domain.in -> rewrite to /admin/*
  if (isAdminSubdomain) {
    if (!pathname.startsWith("/admin")) {
      const url = request.nextUrl.clone();
      url.pathname = pathname === "/" ? "/admin" : `/admin${pathname}`;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  // 2. venue.domain.in -> rewrite to /owner/*
  if (isVenueSubdomain) {
    if (!pathname.startsWith("/owner")) {
      const url = request.nextUrl.clone();
      url.pathname = pathname === "/" ? "/owner" : `/owner${pathname}`;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  // 3. Custom production domain (e.g. happigo.in) -> keep customer-only & redirect /admin, /owner to subdomains
  //    On localhost and *.vercel.app test domains, direct /admin & /owner routes stay accessible for testing.
  if (!isLocalhost && !isVercelPreview && host) {
    const rootDomain = host.replace(/^www\./, "");
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      const stripped = pathname.replace(/^\/admin/, "") || "/";
      return NextResponse.redirect(new URL(`https://admin.${rootDomain}${stripped}`), 308);
    }
    if (pathname === "/owner" || pathname.startsWith("/owner/")) {
      const stripped = pathname.replace(/^\/owner/, "") || "/";
      return NextResponse.redirect(new URL(`https://venue.${rootDomain}${stripped}`), 308);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|mp4|woff2|css|js)$).*)",
  ],
};
