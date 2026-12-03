import { prisma } from "@/lib/db";
import { SearchForm } from "@/components/venues/search-form";
import { HeroBannerCarousel } from "@/components/home/hero-banner-carousel";
import { WishlistHeartButton } from "@/components/common/wishlist-heart";
import {
  DEFAULT_HERO_SLIDES,
  type BannerSlide,
} from "@/lib/promotions/default-banners";
import Link from "next/link";
import Image from "next/image";
import {
  Star,
  ChevronRight,
  Film,
  Building2,
  Moon,
  PartyPopper,
  Heart,
  Play,
  MapPin,
  Clock,
  ShieldCheck,
  Phone,
} from "lucide-react";

export const dynamic = "force-dynamic";

interface PosterSpace {
  id: string;
  name: string;
  subtitle: string;
  rating: string;
  bookings: string;
  price: string;
  image: string;
  href: string;
  badge?: string;
}

const FALLBACK_RECOMMENDED: PosterSpace[] = [
  {
    id: "benz-4k-theatre",
    name: "Benz Circle 4K Theatre",
    subtitle: "Private Theatre · Benz Circle",
    rating: "4.9/5",
    bookings: "1.4K Bookings",
    price: "₹1,200/hr",
    image: "/venues/theatre_benz_circle.jpg",
    href: "/venues/vijayawada/private-theatres",
    badge: "DOLBY ATMOS",
  },
  {
    id: "starlit-rooftop",
    name: "Starlit Sunset Rooftop",
    subtitle: "Open-Sky Deck · Moghalrajpuram",
    rating: "4.8/5",
    bookings: "980 Bookings",
    price: "₹2,500/hr",
    image: "/venues/rooftop_sunset_party.jpg",
    href: "/venues/vijayawada",
    badge: "ROOFTOP",
  },
  {
    id: "emerald-banquet",
    name: "The Emerald Banquet Hall",
    subtitle: "Banquet & Dining · Governorpet",
    rating: "4.9/5",
    bookings: "860 Bookings",
    price: "₹3,500/hr",
    image: "/venues/emerald_banquet_hall.jpg",
    href: "/venues/vijayawada/party-halls",
    badge: "AC HALL",
  },
  {
    id: "velvet-couple-suite",
    name: "Velvet Anniversary Suite",
    subtitle: "Couple Screening · Labbipet",
    rating: "5.0/5",
    bookings: "1.1K Bookings",
    price: "₹1,500/hr",
    image: "/venues/couple_anniversary_suite.jpg",
    href: "/venues/vijayawada",
    badge: "COUPLE VIP",
  },
  {
    id: "neon-birthday-lounge",
    name: "Neon Birthday Lounge",
    subtitle: "Party & Cake Decor · Auto Nagar",
    rating: "4.8/5",
    bookings: "740 Bookings",
    price: "₹1,800/hr",
    image: "/venues/birthday_cake_celebration.jpg",
    href: "/venues/vijayawada",
    badge: "PARTY DECOR",
  },
];

const PREMIERE_SPACES: PosterSpace[] = [
  {
    id: "vip-recliner-arena",
    name: "VIP Recliner Screening Arena",
    subtitle: "150\" Laser · 4K HDR OTT",
    rating: "4.9/5",
    bookings: "₹1,600/hr",
    price: "₹1,600/hr",
    image: "/venues/vip_recliner_lounge.jpg",
    href: "/venues/vijayawada/private-theatres",
  },
  {
    id: "laser-cinema-club",
    name: "Grand Laser Screening Club",
    subtitle: "Dolby 7.1 · Benz Circle",
    rating: "4.9/5",
    bookings: "₹1,400/hr",
    price: "₹1,400/hr",
    image: "/venues/laser_screening_arena.jpg",
    href: "/venues/vijayawada/private-theatres",
  },
  {
    id: "neon-celebration-loft",
    name: "Midnight Neon Party Loft",
    subtitle: "DJ & Fog Entry · Moghalrajpuram",
    rating: "4.8/5",
    bookings: "₹2,200/hr",
    price: "₹2,200/hr",
    image: "/venues/birthday_neon_lounge.jpg",
    href: "/venues/vijayawada",
  },
  {
    id: "royal-banquet-suite",
    name: "Royal Celebration Banquet",
    subtitle: "200 Guests · Central AC",
    rating: "4.9/5",
    bookings: "₹4,000/hr",
    price: "₹4,000/hr",
    image: "/venues/emerald_banquet_hall.jpg",
    href: "/venues/vijayawada/party-halls",
  },
  {
    id: "skyline-rooftop-deck",
    name: "Skyline Open-Air Lounge",
    subtitle: "Sunset Views · Labbipet",
    rating: "4.8/5",
    bookings: "₹2,800/hr",
    price: "₹2,800/hr",
    image: "/venues/rooftop_sunset_party.jpg",
    href: "/venues/vijayawada",
  },
];

const CATEGORY_CARDS = [
  {
    title: "4K Private Theatres",
    count: "18+ Spaces",
    href: "/venues/vijayawada/private-theatres",
    gradient: "from-[#FF6A00] to-[#C2410C]",
    icon: Film,
  },
  {
    title: "Birthday Lounges",
    count: "14+ Spaces",
    href: "/venues/vijayawada?q=Birthday",
    gradient: "from-[#F97316] to-[#EA580C]",
    icon: PartyPopper,
  },
  {
    title: "Rooftop Sunset Decks",
    count: "8+ Spaces",
    href: "/venues/vijayawada?q=Rooftop",
    gradient: "from-[#1F2937] to-[#111827]",
    icon: Moon,
  },
  {
    title: "Banquet & Party Halls",
    count: "12+ Spaces",
    href: "/venues/vijayawada/party-halls",
    gradient: "from-[#FB923C] to-[#EA580C]",
    icon: Building2,
  },
  {
    title: "Couple & Anniversary",
    count: "10+ Spaces",
    href: "/venues/vijayawada?q=Couple",
    gradient: "from-[#27272A] to-[#FF6A00]",
    icon: Heart,
  },
];

const TRENDING_SEARCHES = [
  { title: "Benz Circle 4K Theatre", tag: "Private Theatres", href: "/venues/vijayawada/private-theatres" },
  { title: "Birthday Surprise Setup", tag: "Celebrations", href: "/venues/vijayawada?q=Birthday" },
  { title: "Couple Private Screening", tag: "Anniversary Suites", href: "/venues/vijayawada?q=Couple" },
  { title: "Moghalrajpuram Rooftops", tag: "Open-Sky Decks", href: "/venues/vijayawada?q=Moghalrajpuram" },
  { title: "Emerald Banquet Hall", tag: "Party Halls", href: "/venues/vijayawada/party-halls" },
  { title: "Labbipet Mini Theatre", tag: "4K Dolby Atmos", href: "/venues/vijayawada?q=Labbipet" },
  { title: "Governorpet Party Halls", tag: "Banquets", href: "/venues/vijayawada?q=Governorpet" },
  { title: "Auto Nagar Celebration Space", tag: "Venues", href: "/venues/vijayawada?q=Auto+Nagar" },
];

export default async function HomePage() {
  const now = new Date();
  let dbVenues: any[] = [];
  let activePromotions: any[] = [];
  try {
    [dbVenues, activePromotions] = await Promise.all([
      prisma.venue.findMany({
        where: { status: "APPROVED" },
        include: { media: { where: { isPrimary: true }, take: 1 } },
        orderBy: [{ isFeatured: "desc" }, { avgRating: "desc" }],
        take: 5,
      }),
      prisma.venuePromotion.findMany({
        where: {
          status: "APPROVED",
          startsAt: { lte: now },
          endsAt: { gte: now },
        },
        include: {
          venue: {
            include: { media: { where: { isPrimary: true }, take: 1 } },
          },
        },
        orderBy: [{ priority: "asc" }, { createdAt: "desc" }],
        take: 10,
      }),
    ]);
  } catch {
    dbVenues = [];
    activePromotions = [];
  }

  // Build Hero Banner slides: Admin-approved partner promotions first, padded with Happigo house banners
  const promotedHeroSlides: BannerSlide[] = activePromotions
    .filter((p) => p.placement === "HERO_BANNER")
    .slice(0, 5)
    .map((p) => ({
      id: p.id,
      brandTag: p.brandTag,
      headline: p.headline,
      offerLine: p.offerLine,
      ctaText: p.ctaText || "Book Slot Now",
      ctaHref: `/venue/${p.venue.slug}`,
      footnote: p.footnote || `*Promoted Partner · ${p.venue.locality}, Vijayawada`,
      rightTitle: p.venue.name,
      rightSubtitle: `${p.venue.locality.toUpperCase()} · VIJAYAWADA`,
      image: p.imageUrl || p.venue.media?.[0]?.url || "/venues/theatre_benz_circle.jpg",
      leftBg: "from-[#1A1A1F] via-[#261A12] to-[#111114]",
      isPromoted: true,
    }));

  const heroSlides: BannerSlide[] =
    promotedHeroSlides.length >= 3
      ? promotedHeroSlides
      : [
          ...promotedHeroSlides,
          ...DEFAULT_HERO_SLIDES.slice(0, Math.max(0, 3 - promotedHeroSlides.length)),
        ];

  // Promoted Recommended Boost venues pinned to front
  const boostedVenueCards: PosterSpace[] = activePromotions
    .filter((p) => p.placement === "RECOMMENDED_BOOST")
    .map((p) => ({
      id: `boost-${p.id}`,
      name: p.venue.name,
      subtitle: `${p.venue.venueType?.replaceAll("_", " ") || "Celebration Space"} · ${p.venue.locality || "Vijayawada"}`,
      rating: `${Number(p.venue.avgRating || 4.9).toFixed(1)}/5`,
      bookings: `${(p.venue.reviewCount || 120) + 180} Bookings`,
      price: p.venue.startingPricePaise
        ? `₹${Math.round(p.venue.startingPricePaise / 100).toLocaleString("en-IN")}`
        : "₹1,200/hr",
      image: p.imageUrl || p.venue.media?.[0]?.url || "/venues/theatre_benz_circle.jpg",
      href: `/venue/${p.venue.slug}`,
      badge: "PROMOTED",
    }));

  const boostedIds = new Set(
    activePromotions.filter((p) => p.placement === "RECOMMENDED_BOOST").map((p) => p.venueId)
  );

  // Merge live DB venues with curated Vijayawada poster cards so all 5 slots always stay rich
  const dbVenueCards: PosterSpace[] = dbVenues
    .filter((v) => !boostedIds.has(v.id))
    .map((v, i) => ({
      id: v.id,
      name: v.name,
      subtitle: `${v.venueType?.replaceAll("_", " ") || "Celebration Space"} · ${v.locality || "Vijayawada"}`,
      rating: `${Number(v.avgRating || 4.8).toFixed(1)}/5`,
      bookings: `${(v.reviewCount || 120) + 180} Bookings`,
      price: v.startingPricePaise
        ? `₹${Math.round(v.startingPricePaise / 100).toLocaleString("en-IN")}`
        : "₹1,200/hr",
      image: v.media?.[0]?.url || FALLBACK_RECOMMENDED[i % FALLBACK_RECOMMENDED.length].image,
      href: `/venue/${v.slug}`,
    }));

  const combinedRecommended = [...boostedVenueCards, ...dbVenueCards];
  const recommendedSpaces: PosterSpace[] =
    combinedRecommended.length >= 5
      ? combinedRecommended.slice(0, 5)
      : [...combinedRecommended, ...FALLBACK_RECOMMENDED.slice(combinedRecommended.length)];

  // Promoted Premiere Spotlight venues pinned first in Premiere band
  const promotedPremiereCards: PosterSpace[] = activePromotions
    .filter((p) => p.placement === "PREMIERE_SPOTLIGHT")
    .map((p) => ({
      id: `premiere-${p.id}`,
      name: p.venue.name,
      subtitle: `${p.offerLine} · ${p.venue.locality}`,
      rating: `${Number(p.venue.avgRating || 4.9).toFixed(1)}/5`,
      bookings: p.venue.startingPricePaise
        ? `₹${Math.round(p.venue.startingPricePaise / 100).toLocaleString("en-IN")}`
        : "₹1,500/hr",
      price: p.venue.startingPricePaise
        ? `₹${Math.round(p.venue.startingPricePaise / 100).toLocaleString("en-IN")}`
        : "₹1,500/hr",
      image: p.imageUrl || p.venue.media?.[0]?.url || "/venues/vip_recliner_lounge.jpg",
      href: `/venue/${p.venue.slug}`,
    }));

  const premiereSpaces: PosterSpace[] =
    promotedPremiereCards.length >= 5
      ? promotedPremiereCards.slice(0, 5)
      : [...promotedPremiereCards, ...PREMIERE_SPACES.slice(promotedPremiereCards.length)];

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#333333] selection:bg-[#FF6A00] selection:text-white">
      {/* 1. BOOKMYSHOW-STYLE FULL-WIDTH PEEKING HERO BANNER CAROUSEL (DYNAMIC ADMIN-APPROVED PROMOS + FALLBACKS) */}
      <HeroBannerCarousel slides={heroSlides} />

      {/* 2. RECOMMENDED SPACES — 5-COLUMN PORTRAIT POSTER GRID (EXACT BOOKMYSHOW PROPORTIONS) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 pt-8 pb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[22px] sm:text-[24px] font-bold text-[#333333] tracking-tight">
            Recommended Spaces
          </h2>
          <Link
            href="/venues/vijayawada"
            className="inline-flex items-center gap-0.5 text-[14px] font-normal text-[#FF6A00] hover:underline"
          >
            <span>See All</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="relative">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
            {recommendedSpaces.map((space) => (
              <Link
                key={space.id}
                href={space.href}
                className="group flex flex-col"
              >
                {/* Tall Portrait Poster Card */}
                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[8px] bg-zinc-200 shadow-xs">
                  <Image
                    src={space.image}
                    alt={space.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />

                  {/* Top-left subtle orange badge */}
                  {space.badge && (
                    <span className="absolute top-2.5 left-2.5 rounded bg-[#FF6A00] px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase shadow-xs">
                      {space.badge}
                    </span>
                  )}

                  {/* Top-right Save to Wishlist Heart */}
                  <div className="absolute top-2.5 right-2.5 z-10">
                    <WishlistHeartButton
                      item={{
                        id: space.id,
                        name: space.name,
                        subtitle: space.subtitle,
                        price: space.price,
                        image: space.image,
                        href: space.href,
                      }}
                    />
                  </div>

                  {/* BookMyShow Signature Black Bottom Rating & Bookings Bar */}
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/90 px-3 py-1.5 text-[12px] text-white">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Star className="h-3.5 w-3.5 fill-[#FF6A00] text-[#FF6A00]" />
                      <span>{space.rating}</span>
                    </span>
                    <span className="text-[11px] text-zinc-300 truncate ml-2">
                      {space.bookings}
                    </span>
                  </div>
                </div>

                {/* Clean Title + Subtitle Below Poster */}
                <h3 className="mt-2.5 text-[15px] sm:text-[17px] font-medium text-[#222222] group-hover:text-[#FF6A00] transition leading-snug line-clamp-2">
                  {space.name}
                </h3>
                <p className="mt-0.5 text-[13px] font-normal text-[#666666] line-clamp-1">
                  {space.subtitle}
                </p>
                <p className="mt-0.5 text-[12px] font-bold text-[#FF6A00]">
                  {space.price}
                </p>
              </Link>
            ))}
          </div>

          {/* Right Circular Arrow Button (matching BookMyShow carousel next button) */}
          <Link
            href="/venues/vijayawada"
            aria-label="See more recommended spaces"
            className="hidden lg:flex absolute -right-4 top-[36%] -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-black/55 hover:bg-[#FF6A00] text-white shadow-md transition"
          >
            <ChevronRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* 3. BOOKMYSHOW-STYLE SLIM MID-PAGE BRAND BANNER (HAPPIGO INSTANT PASS) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 py-4">
        <div className="relative overflow-hidden rounded-[10px] bg-gradient-to-r from-[#18181B] via-[#27160B] to-[#18181B] px-6 sm:px-10 py-6 text-white shadow-sm border border-orange-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
              <Image
                src="/brand/happigo-symbol-clean.png"
                alt="Happigo"
                width={38}
                height={31}
                style={{ width: "auto" }}
                className="h-8 object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold tracking-[0.16em] text-[#FFA726] uppercase">
                  HAPPIGO · VIJAYAWADA
                </span>
                <span className="rounded bg-[#FF6A00] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                  LIVE SLOTS
                </span>
              </div>
              <h3 className="text-lg sm:text-2xl font-bold text-white mt-0.5">
                Endless Celebrations Anytime. Anywhere in Vijayawada.
              </h3>
              <p className="text-xs sm:text-sm text-zinc-300 mt-0.5">
                Lock your private 4K theatre, rooftop lounge, or banquet hall in 60 seconds with just 30% UPI advance.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/venues/vijayawada"
              className="rounded-[5px] bg-[#FF6A00] hover:bg-[#E65100] px-6 py-2.5 text-sm font-bold text-white transition whitespace-nowrap"
            >
              Book a Space
            </Link>
            <a
              href="https://wa.me/918885640260?text=Hi%20Happigo!%20I%20want%20to%20book%20a%20celebration%20space"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/25 bg-white/10 hover:bg-white/20 px-4 py-2.5 text-xs font-semibold text-white transition whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5 text-[#FFA726]" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* 4. THE BEST OF LIVE CELEBRATIONS — 5-COLUMN SQUARE CATEGORY CARDS */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[22px] sm:text-[24px] font-bold text-[#333333] tracking-tight">
            The Best Of Celebrations
          </h2>
          <Link
            href="/venues/vijayawada"
            className="inline-flex items-center gap-0.5 text-[14px] font-normal text-[#FF6A00] hover:underline"
          >
            <span>See All</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.title}
                href={cat.href}
                className={`group relative flex aspect-square flex-col justify-between overflow-hidden rounded-[10px] bg-gradient-to-br ${cat.gradient} p-5 text-white shadow-sm hover:shadow-lg transition-all duration-300`}
              >
                <div className="pointer-events-none absolute -right-6 -bottom-6 h-28 w-28 rounded-full bg-white/15 blur-xl group-hover:scale-125 transition-transform" />
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs">
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="relative z-10">
                  <h3 className="text-lg sm:text-xl font-bold leading-tight">
                    {cat.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-white/85">
                    {cat.count}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. DARK PREMIERE BAND (BOOKMYSHOW PREMIERES RE-THEMED IN HAPPIGO CHARCOAL + ORANGE) */}
      <section className="w-full bg-[#18181B] py-10 mt-6 text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          {/* Premiere Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FF6A00] text-white shadow-md shadow-orange-600/30">
                <Play className="h-5 w-5 fill-white ml-0.5" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-wide uppercase text-white leading-none">
                  PREMIERE SPACES
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                  Brand new 4K Dolby Atmos theatres &amp; VIP celebration lounges in Vijayawada
                </p>
              </div>
            </div>
            <Link
              href="/venues/vijayawada/private-theatres"
              className="hidden sm:inline-flex items-center gap-0.5 text-[14px] font-medium text-[#FFA726] hover:underline"
            >
              <span>See All</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {/* 5-Column Dark Poster Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
            {premiereSpaces.map((space) => (
              <Link key={space.id} href={space.href} className="group flex flex-col">
                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[8px] bg-zinc-800">
                  <Image
                    src={space.image}
                    alt={space.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute top-2.5 right-2.5 z-10">
                    <WishlistHeartButton
                      item={{
                        id: space.id,
                        name: space.name,
                        subtitle: space.subtitle,
                        price: space.price,
                        image: space.image,
                        href: space.href,
                      }}
                    />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/95 via-black/60 to-transparent px-3 pt-6 pb-2">
                    <span className="rounded bg-[#FF6A00] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      PREMIERE
                    </span>
                    <span className="text-[11px] font-bold text-[#FFA726]">
                      {space.price}
                    </span>
                  </div>
                </div>
                <h3 className="mt-2.5 text-[15px] sm:text-[16px] font-semibold text-white group-hover:text-[#FFA726] transition leading-snug line-clamp-1">
                  {space.name}
                </h3>
                <p className="mt-0.5 text-[12px] text-zinc-400 line-clamp-1">
                  {space.subtitle}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. QUICK LIVE AVAILABILITY SEARCH CARD */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 pt-10 pb-4">
        <div className="rounded-[10px] bg-white p-5 sm:p-6 shadow-xs border border-zinc-200/80">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF6A00]" />
              <h2 className="text-[18px] font-bold text-[#333333]">
                Check Live Slot Availability
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#FF6A00]" />
                15-Min Instant Lock
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                100% Verified Venues
              </span>
            </div>
          </div>
          <SearchForm />
        </div>
      </section>

      {/* 7. TRENDING SEARCHES RIGHT NOW (EXACT BOOKMYSHOW CHIP GRID IN HAPPIGO ORANGE) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 pb-12">
        <h2 className="text-[22px] sm:text-[24px] font-bold text-[#333333] tracking-tight mb-4">
          Trending Searches Right Now
        </h2>

        <div className="flex flex-wrap gap-3">
          {TRENDING_SEARCHES.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group rounded-[4px] border border-zinc-200 bg-white px-4 py-2.5 hover:border-[#FF6A00] hover:shadow-xs transition"
            >
              <p className="text-[14px] font-medium text-[#FF6A00] group-hover:text-[#E65100]">
                {item.title}
              </p>
              <p className="text-[12px] text-[#666666] mt-0.5 flex items-center gap-1">
                <MapPin className="h-3 w-3 text-zinc-400" />
                <span>{item.tag}</span>
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
