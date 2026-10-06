import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";

export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-semibold tracking-tight">Party Venue</span>
          <span className="hidden text-xs text-muted sm:inline">Vijayawada</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
          <Link href="/venues/vijayawada">Explore</Link>
          <Link href="/venues/vijayawada/private-theatres">Theatres</Link>
          <Link href="/how-it-works">How it works</Link>
          {user?.role === "VENUE_OWNER" || user?.role === "VENUE_STAFF" ? (
            <Link href="/owner">Owner</Link>
          ) : null}
          {user?.role === "PLATFORM_ADMIN" ? <Link href="/admin">Admin</Link> : null}
        </nav>
        <div className="flex items-center gap-3 text-sm">
          {user ? (
            <Link href="/account" className="rounded-full border border-line px-3 py-1.5">
              {user.name.split(" ")[0]}
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-muted">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-accent px-4 py-2 font-medium text-white shadow-sm transition hover:bg-[#7c2d12]"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
