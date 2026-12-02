import Link from "next/link";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth/session";
import { HeaderSearchBar, HeaderRightActions } from "@/components/layout/header-controls";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
      {/* Tier 1: Main White Top Bar (Logo + Wide Search + City Selector + Orange Sign in + Menu) */}
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex flex-1 items-center gap-4 sm:gap-6 min-w-0">
          <Link href="/" className="shrink-0 flex items-center" aria-label="Happigo Home">
            <Image
              src="/brand/happigo-logo-clean.png"
              alt="Happigo"
              width={136}
              height={33}
              style={{ width: "auto" }}
              className="h-8 sm:h-9 object-contain"
              priority
            />
          </Link>

          <HeaderSearchBar />
        </div>

        <HeaderRightActions isLoggedIn={Boolean(user)} />
      </div>

      {/* Tier 2: Secondary Light Gray Sub-Navigation Bar (matching BookMyShow categories strip) */}
      <div className="border-t border-zinc-200/80 bg-[#F5F5F5]">
        <div className="mx-auto flex h-10 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 overflow-x-auto no-scrollbar">
          {/* Left Category Links */}
          <nav className="flex items-center gap-5 sm:gap-6 text-[13px] font-normal text-[#333333] whitespace-nowrap">
            <Link href="/venues/vijayawada/private-theatres" className="hover:text-[#FF6A00] transition">
              Private Theatres
            </Link>
            <Link href="/venues/vijayawada/party-halls" className="hover:text-[#FF6A00] transition">
              Party Halls
            </Link>
            <Link href="/venues/vijayawada" className="hover:text-[#FF6A00] transition">
              Rooftops
            </Link>
            <Link href="/venues/vijayawada?q=Birthday" className="hover:text-[#FF6A00] transition">
              Birthday Lounges
            </Link>
            <Link href="/venues/vijayawada?q=Couple" className="hover:text-[#FF6A00] transition">
              Couple Suites
            </Link>
            <Link href="/venues/vijayawada" className="hover:text-[#FF6A00] transition">
              Celebrations
            </Link>
          </nav>

          {/* Right Utility Links */}
          <nav className="hidden lg:flex items-center gap-5 text-[12px] font-normal text-[#333333] whitespace-nowrap">
            <Link href="/owner/onboarding" className="hover:text-[#FF6A00] transition">
              ListYourSpace
            </Link>
            <Link href="/venues/vijayawada?q=Corporate" className="hover:text-[#FF6A00] transition">
              Corporates
            </Link>
            <Link href="/venues/vijayawada" className="hover:text-[#FF6A00] transition">
              Offers
            </Link>
            <Link href="/about" className="hover:text-[#FF6A00] transition">
              About
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
