import Link from "next/link";
import { Sparkles, Phone, Mail, ShieldCheck, CreditCard, Clock } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-900 bg-slate-950 text-slate-400">
      {/* Upper features strip */}
      <div className="border-b border-slate-800/80">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-rose-500">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-wider">Instant Slot Holds</p>
              <p className="text-[11px] text-slate-400">Lock your preferred date & time for 15 mins</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-emerald-400">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-wider">Pay 30% Advance Only</p>
              <p className="text-[11px] text-slate-400">Pay deposit via UPI / Cards; balance at venue</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-rose-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-wider">100% Verified Venues</p>
              <p className="text-[11px] text-slate-400">Authentic photos, sound specs & pricing</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer links */}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-5 sm:px-6">
        <div className="lg:col-span-2">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-rose-600 to-red-500 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-lg font-black tracking-tight text-white">
              Party<span className="text-rose-500">Venue</span>
              <span className="ml-1 text-[9px] font-bold text-rose-400 bg-rose-950 px-1.5 py-0.5 rounded">
                VIJAYAWADA
              </span>
            </span>
          </Link>
          <p className="mt-3 text-xs leading-relaxed text-slate-400 max-w-sm font-normal">
            Vijayawada's premier celebration marketplace. Book private mini theatres, birthday lounges, and banquet party halls with real-time live availability and instant confirmation.
          </p>

          <div className="mt-4 flex flex-col gap-1.5 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <Phone className="h-3.5 w-3.5 text-rose-500" />
              <span>Host Support: +91 98480 12345 (9 AM - 10 PM)</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Mail className="h-3.5 w-3.5 text-rose-500" />
              <span>support@partyvenuevij.in</span>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="text-xs">
          <p className="font-bold text-white uppercase tracking-wider mb-3">Celebrations</p>
          <div className="flex flex-col gap-2">
            <Link href="/venues/vijayawada/private-theatres" className="hover:text-rose-400 transition">
              Private Mini Theatres
            </Link>
            <Link href="/venues/vijayawada/party-halls" className="hover:text-rose-400 transition">
              Party & Banquet Halls
            </Link>
            <Link href="/venues/vijayawada" className="hover:text-rose-400 transition">
              Birthday Party Lounges
            </Link>
            <Link href="/venues/vijayawada" className="hover:text-rose-400 transition">
              Rooftop Sunset Decks
            </Link>
            <Link href="/venues/vijayawada" className="hover:text-rose-400 transition">
              Anniversary Suites
            </Link>
          </div>
        </div>

        {/* Localities */}
        <div className="text-xs">
          <p className="font-bold text-white uppercase tracking-wider mb-3">Popular Hubs</p>
          <div className="flex flex-col gap-2">
            <Link href="/venues/vijayawada?q=Benz+Circle" className="hover:text-rose-400 transition">
              Benz Circle
            </Link>
            <Link href="/venues/vijayawada?q=Moghalrajpuram" className="hover:text-rose-400 transition">
              Moghalrajpuram
            </Link>
            <Link href="/venues/vijayawada?q=Governorpet" className="hover:text-rose-400 transition">
              Governorpet
            </Link>
            <Link href="/venues/vijayawada?q=Labbipet" className="hover:text-rose-400 transition">
              Labbipet & MG Road
            </Link>
            <Link href="/venues/vijayawada?q=Auto+Nagar" className="hover:text-rose-400 transition">
              Auto Nagar
            </Link>
          </div>
        </div>

        {/* Partners & Legal */}
        <div className="text-xs">
          <p className="font-bold text-white uppercase tracking-wider mb-3">For Partners</p>
          <div className="flex flex-col gap-2">
            <Link href="/owner/onboarding" className="hover:text-rose-400 transition font-semibold text-rose-400">
              List Your Venue →
            </Link>
            <Link href="/owner" className="hover:text-rose-400 transition">
              Owner Dashboard
            </Link>
            <Link href="/how-it-works" className="hover:text-rose-400 transition">
              How It Works
            </Link>
            <Link href="/account" className="hover:text-rose-400 transition">
              My Bookings
            </Link>
            <Link href="/login" className="hover:text-rose-400 transition">
              Partner Login
            </Link>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-slate-900 bg-slate-950/80 py-4 text-center text-[11px] text-slate-500">
        <p>© 2026 PartyVenue Vijayawada. Built with BookMyShow & District UX principles. All rights reserved.</p>
      </div>
    </footer>
  );
}
