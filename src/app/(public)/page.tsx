import { prisma } from "@/lib/db";
import { SearchForm } from "@/components/venues/search-form";
import { VenueCard } from "@/components/venues/venue-card";
import { MOCK_VENUES } from "@/lib/venues/mock-venues";
import Link from "next/link";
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

  // Fallback to rich curated Vijayawada venues if database is empty or not yet seeded
  if (!featured || featured.length === 0) {
    featured = MOCK_VENUES;
  }

  const categories = [
    {
      title: "Private Theatres",
      desc: "4K Laser projection, Dolby Atmos 7.1, plush recliners & custom on-screen birthday greetings.",
      price: "From ₹2,999",
      href: "/venues/vijayawada/private-theatres",
      icon: Film,
      count: "8+ spaces",
    },
    {
      title: "Party & Banquet Halls",
      desc: "Central AC, stage lighting, dedicated dining buffet zones & generator backup for larger groups.",
      price: "From ₹7,999",
      href: "/venues/vijayawada/party-halls",
      icon: Building,
      count: "12+ halls",
    },
    {
      title: "Birthday & Theme Lounges",
      desc: "Custom balloon arches, neon signs, cake cutting backdrops & children's play corners.",
      price: "From ₹4,499",
      href: "/venues/vijayawada",
      icon: PartyPopper,
      count: "6+ venues",
    },
    {
      title: "Rooftop & Terrace Spaces",
      desc: "Open-air scenic terrace decks with fairy lighting and party audio for evening get-togethers.",
      price: "From ₹5,499",
      href: "/venues/vijayawada",
      icon: Sparkles,
      count: "4+ decks",
    },
  ];

  const localities = [
    { name: "Benz Circle", desc: "Premium mini-theatres & party lounges", count: "8 spaces" },
    { name: "Moghalrajpuram", desc: "Boutique screening rooms & cafe venues", count: "6 spaces" },
    { name: "Governorpet", desc: "Spacious family banquet & party halls", count: "5 halls" },
    { name: "Labbipet", desc: "Rooftop decks & photo-ready party studios", count: "4 venues" },
    { name: "Auto Nagar", desc: "Large birthday arenas & family spaces", count: "5 venues" },
    { name: "Kanuru", desc: "Cozy private theatres near colleges", count: "4 spaces" },
  ];

  const perks = [
    {
      icon: Clock,
      title: "Instant Live Availability",
      desc: "No back-and-forth phone calls. See verified morning, afternoon, and evening slots in real time.",
    },
    {
      icon: ShieldCheck,
      title: "15-Minute Slot Hold",
      desc: "Lock your desired slot instantly so nobody else can take it while you coordinate with friends.",
    },
    {
      icon: CreditCard,
      title: "Transparent 30% Advance",
      desc: "Pay only a 30% deposit via UPI or card to confirm. Settle the balance directly at the venue.",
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
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-line bg-gradient-to-b from-stone-100/80 to-surface py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-accent shadow-sm">
              <Sparkles className="h-3.5 w-3.5" /> Vijayawada's Celebration Marketplace
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl md:text-6xl">
              Find the perfect place to celebrate.
            </h1>
            <p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">
              Birthday venues, luxury private theatres, and celebration halls in Vijayawada — with real-time slot availability, transparent packages, and instant advance booking.
            </p>
          </div>

          {/* Interactive Search Bar */}
          <div className="mt-8 rounded-3xl border border-line bg-surface p-3 shadow-md">
            <SearchForm />
          </div>

          {/* Locality Quick Chips */}
          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-stone-500">Popular hubs:</span>
            {["Benz Circle", "Moghalrajpuram", "Governorpet", "Labbipet", "Auto Nagar", "Kanuru"].map((loc) => (
              <Link
                key={loc}
                href={`/venues/vijayawada?q=${encodeURIComponent(loc)}`}
                className="rounded-full border border-line bg-surface px-3 py-1 font-medium text-stone-700 transition hover:border-accent hover:text-accent"
              >
                {loc}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Venues Showcase */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-accent">Top Rated</span>
            <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">Featured celebration venues</h2>
            <p className="mt-1 text-sm text-muted">Hand-picked, verified spaces in prime Vijayawada locations.</p>
          </div>
          <Link
            href="/venues/vijayawada"
            className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
          >
            <span>See all venues</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((v) => (
            <VenueCard key={v.id} venue={v} />
          ))}
        </div>
      </section>

      {/* Popular Categories */}
      <section className="border-y border-line bg-stone-50/70 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-accent">Browse by Type</span>
            <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">Celebration spaces for every vibe</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
              Whether you need an intimate 10-person private screening or an 80-person banquet hall.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => {
              const Icon = c.icon;
              return (
                <Link
                  key={c.title}
                  href={c.href}
                  className="group flex flex-col justify-between rounded-3xl border border-line bg-surface p-6 shadow-sm transition hover:-translate-y-1 hover:border-accent hover:shadow-md"
                >
                  <div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent group-hover:bg-accent group-hover:text-white transition">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-ink">{c.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted">{c.desc}</p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-line/60 pt-3 text-xs">
                    <span className="font-semibold text-accent">{c.price}</span>
                    <span className="text-muted">{c.count}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Explore by Vijayawada Localities */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-accent">Local Neighborhoods</span>
          <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">Explore by Vijayawada locality</h2>
          <p className="mt-2 text-sm text-muted">
            Find venues close to your guests across Vijayawada’s commercial and residential centers.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {localities.map((loc) => (
            <Link
              key={loc.name}
              href={`/venues/vijayawada?q=${encodeURIComponent(loc.name)}`}
              className="flex items-center justify-between rounded-2xl border border-line bg-surface p-4 transition hover:border-accent hover:bg-stone-50/60"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-100 text-stone-600">
                  <MapPin className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-ink">{loc.name}</h3>
                  <p className="text-[11px] text-muted">{loc.desc}</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-accent">{loc.count}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Book With Party Venue */}
      <section className="border-t border-line bg-surface py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-accent">Guaranteed Experience</span>
            <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">Why Vijayawada celebrates with us</h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {perks.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="rounded-3xl border border-line bg-stone-50/70 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-ink">{p.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">{p.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Verified Customer Reviews */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-accent">Real Reviews</span>
          <h2 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">Loved by celebration hosts in Vijayawada</h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="flex flex-col justify-between rounded-3xl border border-line bg-surface p-6 shadow-sm">
              <div>
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-500" />
                  ))}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-stone-700 italic">"{t.review}"</p>
              </div>
              <div className="mt-6 border-t border-line/60 pt-3">
                <p className="font-semibold text-xs text-ink">{t.name}</p>
                <p className="text-[11px] text-muted">{t.occasion} · {t.venue}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Partner Banner */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-3xl border border-line bg-gradient-to-r from-stone-900 to-stone-800 p-8 sm:p-12 text-white">
          <div className="max-w-2xl">
            <span className="rounded-full bg-stone-800 px-3 py-1 text-xs font-semibold text-stone-300">
              For Venue Owners & Theatres
            </span>
            <h2 className="mt-4 text-2xl sm:text-4xl font-bold tracking-tight">
              Own a private theatre or celebration space in Vijayawada?
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-stone-300 leading-relaxed">
              List your property on Party Venue. Get verified online bookings, automated calendar slot management, guaranteed advance deposits, and zero double-bookings.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/owner/onboarding"
                className="rounded-full bg-accent px-6 py-3 text-xs sm:text-sm font-semibold text-white shadow hover:bg-[#7c2d12] transition"
              >
                List Your Venue for Free →
              </Link>
              <Link
                href="/how-it-works"
                className="rounded-full border border-stone-600 bg-stone-800/80 px-5 py-3 text-xs sm:text-sm font-medium text-stone-200 hover:bg-stone-800 transition"
              >
                How It Works
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
