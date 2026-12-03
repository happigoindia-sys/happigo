import Link from "next/link";
import Image from "next/image";
import {
  Phone,
  Mail,
  ShieldCheck,
  CreditCard,
  Clock,
  MapPin,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";

export function SiteFooter() {
  const ecosystemItems = [
    {
      label: "Happigo Venues",
      logo: "/brand/happigovenues-clean.png",
      width: 150,
      height: 54,
      href: "/venues/vijayawada/party-halls",
      tag: "Banquets & Halls",
    },
    {
      label: "Happigo Events",
      logo: "/brand/happigoevents-clean.png",
      width: 150,
      height: 54,
      href: "/venues/vijayawada",
      tag: "Celebrations & Decor",
    },
    {
      label: "Happigo Experiences",
      logo: "/brand/happigoexperiences-clean.png",
      width: 150,
      height: 54,
      href: "/venues/vijayawada/private-theatres",
      tag: "4K Private Theatres",
    },
    {
      label: "Happigo Official",
      logo: "/brand/happigo-logo-clean.png",
      width: 158,
      height: 38,
      href: "/venues/vijayawada",
      tag: "Find It. Book It. Go.",
    },
  ];

  const brandRibbonTags = [
    "4K Dolby Atmos Private Theatres",
    "Benz Circle · MG Road",
    "Luxury Banquet & Party Halls",
    "Moghalrajpuram",
    "Open-Sky Sunset Rooftops",
    "Labbipet",
    "Couple & Anniversary Suites",
    "Governorpet",
    "Instant 15-Min Slot Lock",
    "Auto Nagar",
    "Find It. Book It. Go.",
    "Vijayawada's #1 Celebration Platform",
  ];

  const renderEcosystemTrack = (trackKey: string) => (
    <div
      key={trackKey}
      aria-hidden={trackKey === "b"}
      className="flex shrink-0 items-center gap-4 pr-4"
    >
      {[...ecosystemItems, ...ecosystemItems].map((brand, idx) => (
        <Link
          key={`${trackKey}-${brand.label}-${idx}`}
          href={brand.href}
          className="group flex shrink-0 items-center gap-3.5 rounded-2xl border border-black/6 bg-white px-5 py-2.5 shadow-2xs hover:border-[#FF6A00]/60 hover:shadow-md transition-all duration-300"
        >
          <Image
            src={brand.logo}
            alt={brand.label}
            width={brand.width}
            height={brand.height}
            style={{ width: "auto" }}
            className="h-8 sm:h-9 object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <span className="h-5 w-px bg-zinc-200" />
          <span className="text-[11px] font-semibold text-zinc-500 group-hover:text-[#FF6A00] transition whitespace-nowrap">
            {brand.tag}
          </span>
        </Link>
      ))}
    </div>
  );

  const renderGrandBrandTrack = (trackKey: string) => (
    <div
      key={trackKey}
      aria-hidden={trackKey === "b"}
      className="flex shrink-0 items-center gap-10 sm:gap-14 pr-10 sm:pr-14"
    >
      {[0, 1].map((idx) => (
        <div
          key={`${trackKey}-grand-${idx}`}
          className="flex shrink-0 items-center gap-10 sm:gap-14"
        >
          <div className="flex items-center gap-4">
            <Image
              src="/brand/happigo-symbol-clean.png"
              alt="Happigo"
              width={68}
              height={56}
              style={{ width: "auto" }}
              className="h-11 sm:h-14 object-contain"
            />
            <span className="font-sans text-5xl sm:text-7xl font-black tracking-[-0.03em] text-[#111111] leading-none">
              Happi<span className="text-[#FF6A00]">go</span>
            </span>
          </div>

          <span className="h-2.5 w-2.5 rounded-full bg-[#FF6A00]/80" />

          <span className="font-sans text-4xl sm:text-6xl font-bold text-[#FF6A00] leading-none tracking-[-0.02em]">
            Find It. Book It. Go.
          </span>

          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />

          <span className="font-sans text-4xl sm:text-6xl font-bold tracking-[-0.02em] text-zinc-900/15 uppercase leading-none">
            Vijayawada
          </span>

          <span className="h-2.5 w-2.5 rounded-full bg-[#FF6A00]/80" />

          <span className="font-sans text-4xl sm:text-6xl font-bold text-[#111111] leading-none tracking-[-0.02em]">
            Endless Celebrations
          </span>

          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
        </div>
      ))}
    </div>
  );

  const renderRibbonTrack = (trackKey: string) => (
    <div
      key={trackKey}
      aria-hidden={trackKey === "b"}
      className="flex shrink-0 items-center gap-6 pr-6"
    >
      {brandRibbonTags.map((item, idx) => (
        <div
          key={`${trackKey}-ribbon-${idx}`}
          className="flex shrink-0 items-center gap-6 text-xs sm:text-[13px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap"
        >
          <span className={idx % 2 === 0 ? "text-white" : "text-orange-100"}>
            {item}
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
        </div>
      ))}
    </div>
  );

  return (
    <footer className="border-t border-black/5 bg-white text-zinc-600 overflow-hidden">
      {/* 1. Upper Premium Value Strip */}
      <div className="border-b border-black/5 bg-zinc-50/60">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-8 sm:grid-cols-2 lg:grid-cols-4 sm:px-6">
          <div className="flex items-center gap-3.5 rounded-2xl border border-black/5 bg-white p-3.5 shadow-2xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#FF6A00] border border-orange-100">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#111111] tracking-tight">Instant 15-Min Hold</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Lock celebration slot live</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-black/5 bg-white p-3.5 shadow-2xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#FFA726] border border-amber-100">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#111111] tracking-tight">Pay 30% Advance Only</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Secure UPI hold, rest at venue</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-black/5 bg-white p-3.5 shadow-2xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#111111] tracking-tight">100% Verified Venues</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Acoustic &amp; 4K tested</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-black/5 bg-white p-3.5 shadow-2xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#FF6A00] border border-orange-100">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#111111] tracking-tight">Find It. Book It. Go.</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Instant WhatsApp passes</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Smooth Infinite Scrolling Happigo Ecosystem Showcase */}
      <div className="border-b border-black/5 bg-[#FAFAFA] py-5 marquee-pause-on-hover">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 uppercase tracking-[0.18em] text-[10px] text-zinc-500 font-bold">
            <span className="h-2 w-2 rounded-full bg-[#FF6A00]" />
            <span>The Happigo Ecosystem</span>
          </span>
          <span className="text-[10px] font-semibold text-zinc-400 hidden sm:inline">
            Hover to pause
          </span>
        </div>

        <div className="relative w-full overflow-hidden marquee-fade-edges">
          <div className="animate-marquee-left py-1">
            {renderEcosystemTrack("a")}
            {renderEcosystemTrack("b")}
          </div>
        </div>
      </div>

      {/* 3. Main Luxury Footer Content Columns */}
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Presentation Column */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <Image
                src="/brand/happigo-logo-clean.png"
                alt="Happigo - Find It. Book It. Go."
                width={175}
                height={42}
                style={{ width: "auto" }}
                className="h-10 object-contain"
              />
            </div>
            <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-zinc-600 max-w-sm">
              Vijayawada&apos;s premier celebration &amp; entertainment platform. Discover, reserve, and experience 4K private mini theatres, celebration lounges, and banquet party halls with live slot booking and instant 15-minute lock.
            </p>

            <div className="mt-5 flex flex-col gap-2.5 text-xs">
              <a
                href="tel:+918885640260"
                className="inline-flex items-center gap-2.5 font-bold text-[#111111] hover:text-[#FF6A00] transition"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50 text-[#FF6A00]">
                  <Phone className="h-3.5 w-3.5" />
                </div>
                <span>Host Support: +91 88856 40260 (24x7 WhatsApp)</span>
              </a>

              <a
                href="mailto:happigo.india@gmail.com"
                className="inline-flex items-center gap-2.5 font-bold text-[#111111] hover:text-[#FF6A00] transition"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50 text-[#FF6A00]">
                  <Mail className="h-3.5 w-3.5" />
                </div>
                <span>happigo.india@gmail.com</span>
              </a>

              <div className="inline-flex items-center gap-2.5 font-medium text-zinc-500">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600">
                  <MapPin className="h-3.5 w-3.5" />
                </div>
                <span>Benz Circle &amp; MG Road Hub, Vijayawada, AP</span>
              </div>
            </div>

            {/* Official Social Avatars */}
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://wa.me/918885640260"
                target="_blank"
                rel="noopener noreferrer"
                className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-emerald-300 shadow-xs hover:scale-105 transition"
                title="Happigo WhatsApp Hotline"
              >
                <Image
                  src="/brand/happigowhatsappdp.png"
                  alt="Happigo WhatsApp"
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </a>

              <a
                href="https://www.instagram.com/happigo.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-rose-300 shadow-xs hover:scale-105 transition"
                title="Happigo Instagram"
              >
                <Image
                  src="/brand/happigoinstadp.png"
                  alt="Happigo Instagram"
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </a>

              <div
                className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-200 bg-white p-1.5 shadow-xs"
                title="Happigo Brand Mark"
              >
                <Image
                  src="/brand/happigo-symbol-clean.png"
                  alt="Happigo Symbol"
                  width={26}
                  height={22}
                  style={{ width: "auto" }}
                  className="h-5 object-contain"
                />
              </div>
            </div>
          </div>

          {/* Celebrations */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-3.5">
              Celebrations
            </p>
            <ul className="space-y-2.5 text-xs font-medium text-zinc-600">
              <li>
                <Link href="/venues/vijayawada/private-theatres" className="hover:text-[#FF6A00] transition flex items-center justify-between">
                  <span>Private Theatres</span>
                  <span className="rounded-full bg-orange-100 px-1.5 py-0.5 text-[9px] font-bold text-[#FF6A00]">4K Dolby</span>
                </Link>
              </li>
              <li>
                <Link href="/venues/vijayawada/party-halls" className="hover:text-[#FF6A00] transition">
                  Party &amp; Banquet Halls
                </Link>
              </li>
              <li>
                <Link href="/venues/vijayawada" className="hover:text-[#FF6A00] transition">
                  Birthday Celebration Lounges
                </Link>
              </li>
              <li>
                <Link href="/venues/vijayawada" className="hover:text-[#FF6A00] transition">
                  Rooftop Sunset Decks
                </Link>
              </li>
              <li>
                <Link href="/venues/vijayawada" className="hover:text-[#FF6A00] transition">
                  Anniversary &amp; Couple Suites
                </Link>
              </li>
            </ul>
          </div>

          {/* Hubs */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-3.5">
              Vijayawada Hubs
            </p>
            <ul className="space-y-2.5 text-xs font-medium text-zinc-600">
              <li>
                <Link href="/venues/vijayawada?q=Benz+Circle" className="hover:text-[#FF6A00] transition">
                  Benz Circle (MG Road)
                </Link>
              </li>
              <li>
                <Link href="/venues/vijayawada?q=Moghalrajpuram" className="hover:text-[#FF6A00] transition">
                  Moghalrajpuram
                </Link>
              </li>
              <li>
                <Link href="/venues/vijayawada?q=Governorpet" className="hover:text-[#FF6A00] transition">
                  Governorpet
                </Link>
              </li>
              <li>
                <Link href="/venues/vijayawada?q=Labbipet" className="hover:text-[#FF6A00] transition">
                  Labbipet Commercial
                </Link>
              </li>
              <li>
                <Link href="/venues/vijayawada?q=Auto+Nagar" className="hover:text-[#FF6A00] transition">
                  Auto Nagar (100ft Road)
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-3.5">
              Quick Links
            </p>
            <ul className="space-y-2.5 text-xs font-medium text-zinc-600">
              <li>
                <Link href="/owner/onboarding" className="text-[#FF6A00] font-bold hover:underline flex items-center gap-1">
                  <span>List Your Space</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#FF6A00] transition">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-[#FF6A00] transition">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#FF6A00] transition">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#FF6A00] transition">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* 4. SIGNATURE HAPPIGO SCROLLING BRANDING SHOWCASE */}
      <div className="border-t border-black/5 bg-gradient-to-b from-white via-[#FFF9F4] to-[#FAFAFA] pt-8 pb-6 marquee-pause-on-hover select-none">
        {/* Track A: Grand Editorial Happigo Wordmark & Tagline Marquee (glides left seamlessly) */}
        <div className="relative w-full overflow-hidden marquee-fade-edges py-2">
          <div className="animate-marquee-left-slow items-center">
            {renderGrandBrandTrack("a")}
            {renderGrandBrandTrack("b")}
          </div>
        </div>

        {/* Track B: Reverse Scrolling Vibrant Happigo Orange Highlights Ribbon (glides right seamlessly) */}
        <div className="mt-5 w-full overflow-hidden bg-gradient-to-r from-[#FF6A00] via-[#FF7A1A] to-[#FF6A00] py-3 border-y border-orange-400/40 shadow-xs">
          <div className="animate-marquee-right items-center">
            {renderRibbonTrack("a")}
            {renderRibbonTrack("b")}
          </div>
        </div>
      </div>

      {/* 5. Bottom Copyright Row (extra right/bottom space clear of floating WhatsApp pill) */}
      <div className="bg-[#FAFAFA] border-t border-black/5">
        <div className="mx-auto max-w-7xl px-4 py-6 pb-20 sm:pb-8 sm:pr-48 lg:pr-56 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-3">
          <p>
            © {new Date().getFullYear()} Happigo · A product of{" "}
            <a
              href="https://uxitech.in"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#111111] hover:text-[#FF6A00] underline decoration-zinc-300 hover:decoration-[#FF6A00] underline-offset-2 transition"
            >
              Uxitech
            </a>
            . All rights reserved.
          </p>
          <p className="text-zinc-600 font-medium">
            Find It. Book It. Go. · Live in Vijayawada, Andhra Pradesh
          </p>
        </div>
      </div>
    </footer>
  );
}
