import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import {
  MapPin,
  Search,
  ChevronDown,
  Sparkles,
  Film,
  Building,
  PartyPopper,
  Flame,
  Award,
  Layers,
  Percent,
} from "lucide-react";

export async function SiteHeader() {
  const user = await getCurrentUser();

  const subNavLinks = [
    { label: "Private Theatres", href: "/venues/vijayawada/private-theatres", icon: Film, badge: "Hot" },
    { label: "Party Halls", href: "/venues/vijayawada/party-halls", icon: Building },
    { label: "Birthday Spaces", href: "/venues/vijayawada", icon: PartyPopper },
    { label: "Rooftop Lounges", href: "/venues/vijayawada", icon: Sparkles },
    { label: "Top Rated (4.8+)", href: "/venues/vijayawada?rating=4.8", icon: Award },
    { label: "Under ₹3,999", href: "/venues/vijayawada?budget=399900", icon: Percent, badge: "Save" },
    { label: "All Venues", href: "/venues/vijayawada", icon: Layers },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-white shadow-xs">
      {/* Top tier */}
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand Logo & City */}
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-600 via-rose-500 to-red-500 text-white shadow-sm shadow-rose-600/30 group-hover:scale-105 transition">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 leading-none">
                <span className="text-xl font-black tracking-tight text-slate-900">
                  Party<span className="text-rose-600">Venue</span>
                </span>
                <span className="rounded-md bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold text-rose-700 tracking-wider">
                  DISTRICT
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-500">Vijayawada</span>
            </div>
          </Link>

          {/* City / Locality Pill */}
          <Link
            href="/venues/vijayawada"
            className="hidden items-center gap-1 rounded-full border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-100/70 transition sm:flex"
          >
            <MapPin className="h-3.5 w-3.5 text-rose-600" />
            <span>Vijayawada</span>
            <ChevronDown className="h-3 w-3 text-slate-400" />
          </Link>
        </div>

        {/* Global Search Bar (BookMyShow / District search style) */}
        <div className="hidden max-w-lg flex-1 md:block">
          <form action="/venues/vijayawada" method="GET" className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              name="q"
              placeholder="Search private theatres, party halls, Benz Circle, Moghalrajpuram..."
              className="h-10 w-full rounded-full border border-slate-200 bg-slate-50/80 pl-10 pr-4 text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-rose-500 focus:bg-white focus:ring-4 focus:ring-rose-500/10"
            />
          </form>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Link
            href="/owner/onboarding"
            className="hidden rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition lg:inline-flex items-center gap-1"
          >
            <span>List Your Venue</span>
          </Link>

          {user?.role === "VENUE_OWNER" || user?.role === "VENUE_STAFF" ? (
            <Link
              href="/owner"
              className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
            >
              Owner Portal
            </Link>
          ) : null}

          {user?.role === "PLATFORM_ADMIN" ? (
            <Link
              href="/admin"
              className="rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
            >
              Admin
            </Link>
          ) : null}

          {user ? (
            <Link
              href="/account"
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 transition"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-r from-rose-600 to-red-600 text-[11px] text-white">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:inline">{user.name.split(" ")[0]}</span>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-rose-600 transition"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-red-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-rose-600/30 hover:brightness-105 active:scale-95 transition"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* BookMyShow / District Sub-nav category bar */}
      <div className="border-t border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-6 overflow-x-auto px-4 py-2 text-xs font-semibold text-slate-600 no-scrollbar sm:px-6">
          {subNavLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-slate-700 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <Icon className="h-3.5 w-3.5 text-slate-500 group-hover:text-rose-600" />
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="rounded-full bg-rose-600 px-1.5 py-0.2 text-[9px] font-bold text-white uppercase tracking-wider">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
