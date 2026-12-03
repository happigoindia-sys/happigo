"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  MapPin,
  Bell,
  ShoppingBag,
  Heart,
  Ticket,
  CreditCard,
  MessageSquare,
  Settings,
  Gift,
  HeartHandshake,
  User,
} from "lucide-react";

const VIJAYAWADA_HUBS = [
  "Benz Circle, Vijayawada",
  "Moghalrajpuram, Vijayawada",
  "Labbipet, Vijayawada",
  "Governorpet, Vijayawada",
  "Auto Nagar, Vijayawada",
  "Kanuru, Vijayawada",
  "Krishnalanka, Vijayawada",
  "All Vijayawada",
];

export interface HeaderUserSummary {
  name: string;
  email: string;
  imageUrl?: string | null;
  unreadNotifications?: number;
}

interface HeaderControlsProps {
  user: HeaderUserSummary | null;
}

export function HeaderSearchBar() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/venues/vijayawada?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/venues/vijayawada");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex-1 max-w-[540px]">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for Private Theatres, Party Halls, Rooftops and Celebrations"
        className="w-full h-9 rounded-[4px] border border-zinc-200 bg-white pl-10 pr-4 text-[13px] text-[#333333] placeholder:text-zinc-400 focus:border-[#FF6A00] focus:outline-none transition"
      />
    </form>
  );
}

export function HeaderRightActions({ user }: HeaderControlsProps) {
  const [hub, setHub] = useState("Benz Circle, Vijayawada");
  const [hubOpen, setHubOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const firstName = user?.name?.trim().split(/\s+/)[0] || "Guest";

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setHubOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const selectHub = (selected: string) => {
    setHub(selected);
    setHubOpen(false);
    if (selected === "All Vijayawada") {
      router.push("/venues/vijayawada");
    } else {
      const area = selected.split(",")[0].trim();
      router.push(`/venues/vijayawada?q=${encodeURIComponent(area)}`);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { Accept: "application/json" },
      });
      setDrawerOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      window.location.href = "/";
    } finally {
      setSigningOut(false);
    }
  };

  const drawerItems = [
    {
      label: "Notifications",
      subtitle: "",
      href: "/account?tab=notifications",
      icon: Bell,
      badge:
        user && (user.unreadNotifications ?? 0) > 0
          ? `${user.unreadNotifications} New`
          : undefined,
      badgeStyle: "bg-[#FF6A00] text-white",
    },
    {
      label: "Your Bookings",
      subtitle: "View all your bookings & purchases",
      href: "/account?tab=bookings",
      icon: ShoppingBag,
    },
    {
      label: "Your Wishlist",
      subtitle: "Saved private theatres & celebration spaces",
      href: "/account?tab=wishlist",
      icon: Heart,
    },
    {
      label: "Celebration Passes",
      subtitle: "Active WhatsApp passes & entry codes",
      href: "/account?tab=passes",
      icon: Ticket,
    },
    {
      label: "Happigo Offers",
      subtitle: "View promo codes, cashback & festive deals",
      href: "/account?tab=offers",
      icon: CreditCard,
    },
    {
      label: "Help & Support",
      subtitle: "View commonly asked queries and Chat",
      href: "/account?tab=support",
      icon: MessageSquare,
    },
    {
      label: "Accounts & Settings",
      subtitle: "Location, Profile, Verification & More",
      href: "/account?tab=settings",
      icon: Settings,
    },
    {
      label: "Rewards",
      subtitle: "View your rewards & unlock new ones",
      href: "/account?tab=rewards",
      icon: Gift,
      badge: "3 Unopened",
      badgeStyle: "bg-amber-400 text-[#222222]",
    },
    {
      label: "Happigo Care",
      subtitle: "24x7 Vijayawada celebration concierge",
      href: "/account?tab=care",
      icon: HeartHandshake,
    },
  ];

  return (
    <div className="flex items-center gap-3 sm:gap-5 shrink-0">
      {/* Location Dropdown */}
      <div className="relative hidden md:block" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setHubOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-[13px] font-normal text-[#333333] hover:text-[#FF6A00] transition cursor-pointer"
        >
          <span>{hub}</span>
          <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
        </button>

        {hubOpen && (
          <div className="absolute right-0 mt-2.5 w-60 rounded-md border border-zinc-200 bg-white py-1.5 shadow-lg z-50">
            <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-100">
              Select Vijayawada Hub
            </div>
            {VIJAYAWADA_HUBS.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => selectHub(area)}
                className={`w-full px-3.5 py-2 text-left text-[13px] flex items-center gap-2 hover:bg-orange-50 hover:text-[#FF6A00] transition cursor-pointer ${
                  hub === area ? "font-bold text-[#FF6A00] bg-orange-50/60" : "text-[#333333]"
                }`}
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FF6A00]" />
                <span className="truncate">{area}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Logged-in BookMyShow-style "Hi, FirstName" trigger OR orange "Sign in" button */}
      {user ? (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 hover:bg-zinc-100 transition cursor-pointer"
          aria-label="Open customer account menu"
        >
          {user.imageUrl ? (
            <div className="relative h-7 w-7 overflow-hidden rounded-full border border-zinc-200">
              <Image
                src={user.imageUrl}
                alt={user.name}
                fill
                sizes="28px"
                className="object-cover"
              />
            </div>
          ) : (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-200 text-zinc-600">
              <User className="h-4 w-4" />
            </span>
          )}
          <span className="text-[13px] font-medium text-[#333333] max-w-[110px] truncate">
            Hi, {firstName}
          </span>
        </button>
      ) : (
        <>
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-[4px] bg-[#FF6A00] hover:bg-[#E65100] px-4 py-1.5 text-[12px] font-medium text-white transition whitespace-nowrap"
          >
            Sign in
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="p-1 text-[#333333] hover:text-[#FF6A00] transition cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </>
      )}

      {/* BookMyShow-Style White Right-Side Slide-Over Customer Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Dimmed backdrop */}
          <div
            className="fixed inset-0 bg-black/55 transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />

          {/* White Drawer Panel */}
          <div className="relative z-10 flex h-full w-[360px] max-w-[92vw] flex-col bg-white shadow-2xl">
            {/* Top Profile Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 bg-white">
              {user ? (
                <>
                  <div className="min-w-0 pr-3">
                    <p className="text-[19px] font-bold text-[#222222] leading-tight truncate">
                      {user.name}
                    </p>
                    <Link
                      href="/account?tab=profile"
                      onClick={() => setDrawerOpen(false)}
                      className="mt-0.5 inline-flex items-center gap-0.5 text-[12px] text-zinc-500 hover:text-[#FF6A00] transition"
                    >
                      <span>Edit Profile</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close account drawer"
                    className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-200 text-zinc-500 hover:ring-2 hover:ring-orange-200 transition cursor-pointer"
                  >
                    {user.imageUrl ? (
                      <Image
                        src={user.imageUrl}
                        alt={user.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    ) : (
                      <User className="h-5 w-5" />
                    )}
                  </button>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-[19px] font-bold text-[#222222] leading-tight">Hey!</p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Unlock offers &amp; instant slot booking
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close menu"
                    className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Guest Prompt Banner when not signed in */}
            {!user && (
              <div className="flex items-center justify-between gap-3 border-b border-zinc-200 bg-orange-50/70 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-[#FF6A00]">
                    <Gift className="h-4 w-4" />
                  </div>
                  <p className="text-xs font-medium text-zinc-700 leading-snug">
                    Unlock ₹500 off &amp; instant WhatsApp passes
                  </p>
                </div>
                <Link
                  href="/login"
                  onClick={() => setDrawerOpen(false)}
                  className="shrink-0 rounded-[4px] border border-[#FF6A00] bg-white px-3 py-1.5 text-xs font-bold text-[#FF6A00] hover:bg-[#FF6A00] hover:text-white transition"
                >
                  Login / Register
                </Link>
              </div>
            )}

            {/* Menu List (Exact BookMyShow clean rows with icon, title, subtitle, chevron) */}
            <nav className="flex-1 overflow-y-auto divide-y divide-zinc-100">
              {drawerItems.map((item) => {
                const Icon = item.icon;
                const locked = !user && item.href.startsWith("/account");
                const targetHref = locked ? `/login?next=${encodeURIComponent(item.href)}` : item.href;

                return (
                  <Link
                    key={item.label}
                    href={targetHref}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center justify-between px-5 py-3.5 hover:bg-zinc-50 transition group ${
                      locked ? "opacity-75" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Icon className="h-[18px] w-[18px] shrink-0 text-zinc-600 group-hover:text-[#FF6A00] transition" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-normal text-[#333333] group-hover:text-[#111111]">
                            {item.label}
                          </span>
                          {item.badge && (
                            <span
                              className={`rounded-[3px] px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                                item.badgeStyle || "bg-amber-400 text-[#222222]"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </div>
                        {item.subtitle && (
                          <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-[#FF6A00] transition" />
                  </Link>
                );
              })}
            </nav>

            {/* Bottom Fixed Sign Out Bar (Exact BookMyShow outlined full-width button in Happigo Orange) */}
            {user && (
              <div className="border-t border-zinc-200 bg-white p-4">
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="w-full rounded-[6px] border border-[#FF6A00] bg-white py-2.5 text-[14px] font-medium text-[#FF6A00] hover:bg-[#FF6A00] hover:text-white transition cursor-pointer disabled:opacity-60"
                >
                  {signingOut ? "Signing out..." : "Sign out"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
