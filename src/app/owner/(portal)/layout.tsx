import Link from "next/link";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { LayoutDashboard, ArrowLeft, Megaphone } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";

export default async function OwnerPortalLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "VENUE_OWNER" && user.role !== "VENUE_STAFF" && user.role !== "PLATFORM_ADMIN")) {
    redirect("/owner/login");
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#222222]">
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/owner" className="flex items-center gap-3">
              <Image
                src="/brand/happigo-logo-clean.png"
                alt="Happigo"
                width={136}
                height={33}
                style={{ width: "auto" }}
                className="h-8 object-contain"
                priority
              />
              <span className="rounded bg-orange-100 border border-orange-200 px-2.5 py-0.5 text-[11px] font-bold text-[#FF6A00] uppercase tracking-wider">
                Partner
              </span>
            </Link>

            <nav className="hidden items-center gap-5 text-xs font-medium text-zinc-600 md:flex">
              <Link href="/owner" className="flex items-center gap-1.5 hover:text-[#FF6A00] text-[#222222]">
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
            <a
              href="https://happigo.in"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-[#FF6A00] transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Marketplace
            </a>
            <span className="hidden md:inline text-xs font-medium text-zinc-600 border-l border-zinc-200 pl-3">
              {user.name}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
