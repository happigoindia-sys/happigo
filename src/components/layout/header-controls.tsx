"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  ChevronDown,
  Menu,
  X,
  MapPin,
  Film,
  Building2,
  Moon,
  PartyPopper,
  Heart,
  Phone,
  User,
  LogIn,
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

interface HeaderControlsProps {
  isLoggedIn: boolean;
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

export function HeaderRightActions({ isLoggedIn }: HeaderControlsProps) {
  const [hub, setHub] = useState("Benz Circle, Vijayawada");
  const [hubOpen, setHubOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setHubOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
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

  return (
    <div className="flex items-center gap-3 sm:gap-5 shrink-0">
      {/* Location Dropdown (matching BookMyShow city selector) */}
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

      {/* Sign in / Account CTA button (BookMyShow compact rounded-4px style in Happigo Orange) */}
      {isLoggedIn ? (
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#FF6A00] hover:bg-[#E65100] px-4 py-1.5 text-[12px] font-medium text-white transition"
        >
          <User className="h-3.5 w-3.5" />
          <span>Account</span>
        </Link>
      ) : (
        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-[4px] bg-[#FF6A00] hover:bg-[#E65100] px-4 py-1.5 text-[12px] font-medium text-white transition whitespace-nowrap"
        >
          Sign in
        </Link>
      )}

      {/* Hamburger Menu Icon */}
      <button
        type="button"
        onClick={() => setMenuOpen(true)}
        aria-label="Open menu"
        className="p-1 text-[#333333] hover:text-[#FF6A00] transition cursor-pointer"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Slide-out Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#1F2533] px-5 py-4 text-white">
              <div>
                <p className="text-lg font-bold leading-tight">Hey! Welcome</p>
                <p className="text-xs text-zinc-300 mt-0.5">Happigo · Vijayawada</p>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="rounded p-1 text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-zinc-200 px-5 py-3.5 flex items-center justify-between bg-orange-50/60">
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-700">
                <span>Unlock instant slot holds &amp; offers</span>
              </div>
              <Link
                href={isLoggedIn ? "/account" : "/login"}
                onClick={() => setMenuOpen(false)}
                className="rounded border border-[#FF6A00] px-3 py-1 text-xs font-bold text-[#FF6A00] hover:bg-[#FF6A00] hover:text-white transition whitespace-nowrap"
              >
                {isLoggedIn ? "Account" : "Login"}
              </Link>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-zinc-100">
              <div className="py-2">
                <p className="px-5 py-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Explore Vijayawada
                </p>
                <Link
                  href="/venues/vijayawada/private-theatres"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-5 py-3 text-sm text-[#333333] hover:bg-zinc-50 hover:text-[#FF6A00]"
                >
                  <Film className="h-4 w-4 text-[#FF6A00]" />
                  <span>4K Private Theatres</span>
                </Link>
                <Link
                  href="/venues/vijayawada/party-halls"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-5 py-3 text-sm text-[#333333] hover:bg-zinc-50 hover:text-[#FF6A00]"
                >
                  <Building2 className="h-4 w-4 text-[#FF6A00]" />
                  <span>Party &amp; Banquet Halls</span>
                </Link>
                <Link
                  href="/venues/vijayawada"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-5 py-3 text-sm text-[#333333] hover:bg-zinc-50 hover:text-[#FF6A00]"
                >
                  <Moon className="h-4 w-4 text-[#FF6A00]" />
                  <span>Open-Sky Rooftops</span>
                </Link>
                <Link
                  href="/venues/vijayawada"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-5 py-3 text-sm text-[#333333] hover:bg-zinc-50 hover:text-[#FF6A00]"
                >
                  <PartyPopper className="h-4 w-4 text-[#FF6A00]" />
                  <span>Birthday Lounges</span>
                </Link>
                <Link
                  href="/venues/vijayawada"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-5 py-3 text-sm text-[#333333] hover:bg-zinc-50 hover:text-[#FF6A00]"
                >
                  <Heart className="h-4 w-4 text-[#FF6A00]" />
                  <span>Couple &amp; Anniversary Suites</span>
                </Link>
              </div>

              <div className="py-2">
                <p className="px-5 py-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Partner &amp; Support
                </p>
                <Link
                  href="/owner/onboarding"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-5 py-3 text-sm font-semibold text-[#FF6A00] hover:bg-orange-50/50"
                >
                  <LogIn className="h-4 w-4" />
                  <span>List Your Space on Happigo</span>
                </Link>
                <a
                  href="https://wa.me/918885640260?text=Hi%20Happigo!%20I%20need%20help%20booking%20a%20space"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-5 py-3 text-sm text-[#333333] hover:bg-zinc-50"
                >
                  <Phone className="h-4 w-4 text-emerald-600" />
                  <span>24x7 WhatsApp (+91 88856 40260)</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
