import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { LayoutDashboard, ArrowLeft, Megaphone } from "lucide-react";

export default async function OwnerPortalLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "VENUE_OWNER" && user.role !== "VENUE_STAFF" && user.role !== "PLATFORM_ADMIN")) {
    redirect("/owner/login");
  }

  return (
    <div className="min-h-screen bg-stone-100/60">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/owner" className="flex items-center gap-2">
              <span className="rounded-lg bg-ink px-2.5 py-1 text-xs font-semibold text-white">Owner Portal</span>
              <span className="font-semibold text-ink text-sm sm:text-base">Happigo Partner</span>
            </Link>

            <nav className="hidden items-center gap-5 text-xs font-medium text-muted md:flex">
              <Link href="/owner" className="flex items-center gap-1.5 hover:text-accent text-ink">
                <LayoutDashboard className="h-4 w-4" /> Overview
              </Link>
              <Link
                href="/owner/promotions"
                className="flex items-center gap-1.5 rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[#FF6A00] font-semibold hover:bg-[#FF6A00] hover:text-white transition"
              >
                <Megaphone className="h-3.5 w-3.5" /> Promote Venue
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/" className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink">
              <ArrowLeft className="h-3.5 w-3.5" /> Marketplace
            </Link>
            <span className="text-xs font-medium text-stone-600 border-l border-line pl-3">
              {user.name}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
