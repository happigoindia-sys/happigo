import { prisma } from "@/lib/db";
import { SearchForm } from "@/components/venues/search-form";
import { VenueCard } from "@/components/venues/venue-card";
import { MOCK_VENUES } from "@/lib/venues/mock-venues";
import Link from "next/link";
import Image from "next/image";
import {
  Film,
  Sparkles,
  PartyPopper,
  Clock,
  ShieldCheck,
  CreditCard,
  Building,
  ArrowRight,
  Star,
  MapPin,
  Flame,
  Award,
  ChevronRight,
  Percent,
  CheckCircle2,
  Tv,
  HeartHandshake,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let featured: any[] = [];
  try {
    featured = await prisma.venue.findMany({
      where: { status: "APPROVED" },
      include: { media: { where: { isPrimary: true }, take: 1 }, amenities: true },
      orderBy: [{ isFeatured: "desc" }, { avgRating: "desc" }],
      take: 6,
    });
  } catch {
    featured = [];
  }

  if (!featured || featured.length === 0) {
    featured = MOCK_VENUES;
  }

  // Quick categories in District / BookMyShow story-circle format
  const quickCategories = [
    { label: "Private Theatres", count: "3 Venues", href: "/venues/vijayawada/private-theatres", icon: Film, color: "from-rose-500 to-red-600", emoji: "🎬" },
    { label: "Party Halls", count: "2 Halls", href: "/venues/vijayawada/party-halls", icon: Building, color: "from-amber-500 to-orange-600", emoji: "🎂" },
    { label: "Rooftop Decks", count: "1 Venue", href: "/venues/vijayawada", icon: Sparkles, color: "from-purple-500 to-indigo-600", emoji: "🥂" },
    { label: "Kids Lounges", count: "1 Arena", href: "/venues/vijayawada", icon: PartyPopper, color: "from-emerald-500 to-teal-600", emoji: "🎈" },
    { label: "Under ₹3,999", count: "4 Deals", href: "/venues/vijayawada?budget=399900", icon: Percent, color: "from-pink-500 to-rose-600", emoji: "🏷️" },
    { label: "Top Rated (4.8+)", count: "6 Venues", href: "/venues/vijayawada", icon: Award, color: "from-blue-500 to-cyan-600", emoji: "⭐" },
  ];

  const localities = [
    { name: "Benz Circle", desc: "Heart of the city · 4K Mini Theatres", count: "2 Spaces", image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80" },
    { name: "Moghalrajpuram", desc: "Siddhartha College road · Starlit lounges", count: "1 Space", image: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=400&q=80" },
    { name: "Governorpet", desc: "Family banquet halls · AC party halls", count: "1 Space", image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=400&q=80" },
    { name: "Labbipet", desc: "MG Road · Scenic rooftop party terrace", count: "1 Space", image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=400&q=80" },
    { name: "Auto Nagar", desc: "100ft Road · Kids theme celebration arena", count: "1 Space", image: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=400&q=80" },
    { name: "Kanuru", desc: "VR Siddhartha road · Intimate screening", count: "1 Space", image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=400&q=80" },
  ];

  const collections = [
    {
      title: "Top Private Theatres for Birthdays",
      subtitle: "Dolby Atmos 7.1, 4K Laser & Recliner Lounges",
      price: "From ₹2,999",
      tag: "MOST POPULAR",
      href: "/venues/vijayawada/private-theatres",
      image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Party & Banquet Halls (20 - 80 Guests)",
      subtitle: "Central AC, Stage, Buffet Area & Generator Backup",
      price: "From ₹7,999",
      tag: "FAMILY SPECIAL",
      href: "/venues/vijayawada/party-halls",
      image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Rooftop Lounges & Sunset Terraces",
      subtitle: "Open-Air Neon Vibes Overlooking Vijayawada",
      price: "From ₹5,499",
      tag: "NIGHT VIBE",
      href: "/venues/vijayawada",
      image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80",
    },
  ];

  const testimonials = [
    {
      name: "Ananya Reddy",
      occasion: "25th Birthday",
      venue: "Glow Private Theatre · Benz Circle",
      review:
        "The best celebration experience in Vijayawada! The recliners were super comfy, sound was theater-grade, and the customized video played right when the cake arrived.",
      rating: 5,
    },
    {
      name: "Suresh Babji",
      occasion: "Daughter's 1st Birthday",
      venue: "Ribbon Loft · Governorpet",
      review:
        "Seamless booking. We booked the 4-hour evening slot online. Everything was clean, AC was chilling, and catering staff were well-coordinated.",
      rating: 5,
    },
    {
      name: "Pooja & Karthik",
      occasion: "Surprise Anniversary",
      venue: "Starlit Lounge · Moghalrajpuram",
      review:
        "The fiber-optic starry ceiling was unbelievable. My husband was completely blown away. Booking took literally 2 minutes on the website.",
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70">
      {/* BookMyShow / District Hero Banner Showcase */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        {/* Ambient glow backgrounds */}
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-rose-600/20 blur-3xl" />
        <div className="absolute top-1/2 -left-40 h-96 w-96 rounded-full bg-purple-600/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            {/* Left Hero text */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-950/60 px-3 py-1 text-xs font-bold text-rose-400 backdrop-blur-md">
                <Flame className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                <span>VIJAYAWADA'S #1 CELEBRATION BOOKING PLATFORM</span>
              </div>

              <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl lg:text-6xl text-white leading-tight">
                Celebrate in Style. <br />
                <span className="bg-gradient-to-r from-rose-400 via-rose-500 to-amber-300 bg-clip-text text-transparent">
                  Private Theatres & Halls
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                Book private mini theatres with 4K laser projection & Dolby Atmos 7.1, or spacious banquet halls across Vijayawada. Real-time slot availability, instant 15-min hold, and transparent 30% advance.
              </p>

              {/* Social Proof Badges */}
              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-300">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>Verified Venues & Photos</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-rose-400" />
                  <span>Instant 15-Min Hold</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CreditCard className="h-4 w-4 text-amber-400" />
                  <span>30% Advance Online</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Card (Cinematic Featured Card) */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/90 p-5 shadow-2xl backdrop-blur-xl">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80"
                  alt="Private Theatre Screening"
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                    ⭐ TOP PICK
                  </span>
                  <span className="rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
                    BENZ CIRCLE
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <p className="text-lg font-bold">Glow Private Mini Theatre</p>
                  <p className="text-xs text-slate-300">4K Laser · Dolby Atmos · Birthday Cake Cutting</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400">Starting from</span>
                  <p className="text-xl font-black text-rose-400">₹3,499 <span className="text-xs text-slate-400 line-through">₹4,999</span></p>
                </div>
                <Link
                  href="/venue/glow-private-theatre-benz-circle"
                  className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 py-2 text-xs font-bold text-white shadow hover:brightness-110 transition"
                >
                  <span>Book Slot</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Floating Search Widget (BookMyShow / District Style) */}
          <div className="mt-10 sm:mt-12">
            <SearchForm />
          </div>

          {/* Locality Quick Filter Chips */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-slate-400">Popular hubs:</span>
            {["Benz Circle", "Moghalrajpuram", "Governorpet", "Labbipet", "Auto Nagar", "Kanuru"].map((loc) => (
              <Link
                key={loc}
                href={`/venues/vijayawada?q=${encodeURIComponent(loc)}`}
                className="rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1 font-semibold text-slate-300 transition hover:border-rose-500 hover:text-white"
              >
                📍 {loc}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* District-Style Category Story Circles */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between pb-3">
          <h2 className="text-lg font-black text-slate-900 sm:text-xl">What are you celebrating?</h2>
          <span className="text-xs font-semibold text-rose-600">Explore all categories</span>
        </div>

        <div className="flex items-center gap-4 overflow-x-auto pb-2 no-scrollbar sm:gap-6">
          {quickCategories.map((cat) => (
            <Link
              key={cat.label}
              href={cat.href}
              className="group flex flex-col items-center gap-2 shrink-0 transition"
            >
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${cat.color} text-2xl shadow-md transition-transform group-hover:scale-105 group-active:scale-95 text-white`}
              >
                <span>{cat.emoji}</span>
              </div>
              <div className="text-center">
                <p className="text-xs font-bold text-slate-900 group-hover:text-rose-600 transition-colors">
                  {cat.label}
                </p>
                <p className="text-[10px] font-medium text-slate-400">{cat.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending / Recommended Venues (BookMyShow Movie/Event Card Grid) */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex items-end justify-between border-b border-slate-200/80 pb-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-600">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Recommended in Vijayawada</span>
            </div>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Featured Celebration Spaces
            </h2>
          </div>
          <Link
            href="/venues/vijayawada"
            className="hidden items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700 sm:flex"
          >
            <span>See all venues ({featured.length})</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        {/* 6 Cards Grid */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((v) => (
            <VenueCard key={v.id} venue={v} />
          ))}
        </div>

        <div className="mt-8 flex justify-center sm:hidden">
          <Link
            href="/venues/vijayawada"
            className="flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-800 shadow-sm"
          >
            <span>View All Venues</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* District Curated Collections / Experience Cards */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600">Curated For You</span>
            <h2 className="mt-0.5 text-xl font-black text-slate-900 sm:text-2xl">Vijayawada Vibe Collections</h2>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {collections.map((col) => (
            <Link
              key={col.title}
              href={col.href}
              className="group relative flex flex-col justify-end overflow-hidden rounded-3xl aspect-[16/11] p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
            >
              <Image
                src={col.image}
                alt={col.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />

              <div className="relative z-10 text-white">
                <span className="inline-block rounded-md bg-rose-600 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
                  {col.tag}
                </span>
                <h3 className="mt-2 text-lg font-bold text-white group-hover:text-rose-400 transition-colors">
                  {col.title}
                </h3>
                <p className="mt-1 text-xs text-slate-300">{col.subtitle}</p>
                <div className="mt-3 flex items-center justify-between border-t border-white/20 pt-2 text-xs">
                  <span className="font-bold text-rose-400">{col.price}</span>
                  <span className="font-semibold text-white group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                    Explore →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Explore By Vijayawada Localities (District Style) */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600">City Hubs</span>
            <h2 className="mt-0.5 text-xl font-black text-slate-900 sm:text-2xl">Explore by Vijayawada Locality</h2>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {localities.map((loc) => (
            <Link
              key={loc.name}
              href={`/venues/vijayawada?q=${encodeURIComponent(loc.name)}`}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs transition hover:border-slate-300 hover:shadow-md"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                <Image src={loc.image} alt={loc.name} fill className="object-cover" sizes="56px" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-rose-600 transition-colors">
                  {loc.name}
                </h3>
                <p className="text-xs text-slate-500 truncate">{loc.desc}</p>
                <span className="mt-0.5 inline-block text-[10px] font-semibold text-rose-600">
                  {loc.count}
                </span>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-slate-700 transition" />
            </Link>
          ))}
        </div>
      </section>

      {/* The PartyVenue Booking Guarantee */}
      <section className="border-y border-slate-200/80 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600">Zero Hassle Experience</span>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Why 50,000+ Vijayawada hosts trust PartyVenue
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">Real-Time Slot Calendar</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Never call venue owners or wait for WhatsApp replies. Pick exact 10 AM, 1 PM, 4 PM, or 7 PM slots live.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">15-Minute Free Slot Hold</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Lock your desired private theatre or hall instantly. Coordinate with your group before paying the advance.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                <CreditCard className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">30% Advance Deposit</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Confirm your slot with only a 30% advance via UPI or card. Pay the remaining 70% directly at check-in.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Customer Reviews Wall */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600">Real Experiences</span>
          <h2 className="mt-1 text-2xl font-black text-slate-900 sm:text-3xl">Celebration stories in Vijayawada</h2>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <div>
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400" />
                  ))}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-700 italic font-medium">
                  "{t.review}"
                </p>
              </div>
              <div className="mt-6 border-t border-slate-100 pt-3">
                <p className="font-bold text-xs text-slate-900">{t.name}</p>
                <p className="text-[11px] text-slate-500">{t.occasion} · {t.venue}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Partner Banner (BookMyShow for Partners / District Partner) */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950 p-8 sm:p-12 text-white shadow-xl">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-300">
              <Sparkles className="h-3 w-3" /> FOR VENUE OWNERS & THEATRES
            </span>
            <h2 className="mt-4 text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              List your Private Theatre or Party Hall on PartyVenue
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              Join Vijayawada’s dedicated celebration booking network. Automated calendar slots, zero double-booking, direct online advance deposits, and access to thousands of local party hosts.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/owner/onboarding"
                className="rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-red-600 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-rose-600/30 hover:brightness-110 active:scale-95 transition"
              >
                List Your Venue for Free →
              </Link>
              <Link
                href="/how-it-works"
                className="rounded-full border border-slate-700 bg-slate-800/80 px-5 py-3 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-slate-800 transition"
              >
                Learn How It Works
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
