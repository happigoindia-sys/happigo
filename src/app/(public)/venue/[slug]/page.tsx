import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getPublicVenue } from "@/lib/venues/search";
import { BookingPanel } from "@/components/booking/booking-panel";
import { formatInrFromPaise } from "@/lib/utils";
import { VenueMap } from "@/components/maps/venue-map";
import {
  MapPin,
  Star,
  ShieldCheck,
  Check,
  Clock,
  Building2,
  Share2,
  Heart,
  ChevronRight,
  Info,
} from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const venue = await getPublicVenue(slug).catch(() => null);
  if (!venue) return { title: "Venue Not Found" };
  return {
    title: `${venue.name} - Vijayawada Celebration Venue | Happigo`,
    description: venue.tagline ?? venue.description.slice(0, 150),
    alternates: { canonical: `/venue/${venue.slug}` },
  };
}

export default async function VenuePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const venue = await getPublicVenue(slug).catch(() => null);
  if (!venue) notFound();

  const mediaList = venue.media || [];
  const primaryCover = mediaList[0]?.url || "https://images.unsplash.com/photo-1517457373958-b7bdd4587205";
  const secondaryPhotos = mediaList.slice(1, 3);

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-slate-200/70 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Link href="/" className="hover:text-[#FF6A00] transition">
              Home
            </Link>
            <ChevronRight className="h-3 w-3 text-slate-400" />
            <Link href={`/venues/${venue.city.slug}`} className="hover:text-[#FF6A00] transition">
              {venue.city.name}
            </Link>
            <ChevronRight className="h-3 w-3 text-slate-400" />
            <span className="text-slate-400">{venue.locality}</span>
            <ChevronRight className="h-3 w-3 text-slate-400" />
            <span className="text-slate-900 font-semibold truncate max-w-[200px] sm:max-w-none">
              {venue.name}
            </span>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
            >
              <Share2 className="h-3.5 w-3.5 text-slate-500" />
              Share
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-xs hover:bg-[#FFF3E0] hover:text-[#FF6A00] transition"
            >
              <Heart className="h-3.5 w-3.5" />
              Save
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Gallery Mosaic Banner (District / BookMyShow Style) */}
        <div className="grid gap-3 md:grid-cols-3 md:h-[420px] rounded-3xl overflow-hidden shadow-sm bg-slate-900">
          <div className="relative md:col-span-2 h-72 md:h-full overflow-hidden group">
            <Image
              src={primaryCover}
              alt={venue.name}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              priority
              sizes="(max-width: 768px) 100vw, 66vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-4 flex items-center gap-2">
              <span className="rounded-full bg-[#FF6A00]/95 backdrop-blur-md px-3 py-1 text-xs font-bold text-white shadow-md">
                Featured Space
              </span>
              <span className="rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-xs font-medium text-white">
                {mediaList.length} Photos
              </span>
            </div>
          </div>

          <div className="hidden md:grid md:grid-rows-2 gap-3">
            {secondaryPhotos.length > 0 ? (
              secondaryPhotos.map((item: any, idx: number) => (
                <div key={item.id || idx} className="relative h-full overflow-hidden group">
                  <Image
                    src={item.url}
                    alt={`${venue.name} photo ${idx + 2}`}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="33vw"
                  />
                </div>
              ))
            ) : (
              <div className="relative h-full overflow-hidden">
                <Image
                  src={primaryCover}
                  alt={venue.name}
                  fill
                  className="object-cover opacity-80"
                  sizes="33vw"
                />
              </div>
            )}
          </div>
        </div>

        {/* Main Content & Booking Panel Grid */}
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Left Column: Venue Details */}
          <div className="space-y-10">
            {/* Header Title Section */}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-xs font-extrabold text-white shadow-xs">
                  <Star className="h-3 w-3 fill-white" />
                  {Number(venue.avgRating).toFixed(1)}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  ({venue.reviewCount} verified reviews)
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {venue.venueType.replaceAll("_", " ")}
                </span>
                {venue.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    <ShieldCheck className="h-3 w-3 text-emerald-600" />
                    Verified Partner
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                {venue.name}
              </h1>

              {venue.tagline && (
                <p className="mt-1 text-base font-medium text-[#FF6A00]">
                  {venue.tagline}
                </p>
              )}

              <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                <MapPin className="h-4 w-4 text-[#FF6A00] shrink-0" />
                <span>
                  {venue.locality}, {venue.city.name} —{" "}
                  <span className="text-slate-400">{venue.addressLine}</span>
                </span>
              </div>
            </div>

            {/* Feature Highlights Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
              <div className="border-r border-slate-100 pr-3">
                <p className="text-xs font-medium text-slate-400">Capacity</p>
                <p className="text-sm font-bold text-slate-800">
                  {venue.minCapacity} – {venue.maxCapacity} Guests
                </p>
              </div>
              <div className="sm:border-r border-slate-100 pr-3">
                <p className="text-xs font-medium text-slate-400">Starting At</p>
                <p className="text-sm font-bold text-[#FF6A00]">
                  {formatInrFromPaise(venue.startingPricePaise)}
                </p>
              </div>
              <div className="border-r border-slate-100 pr-3">
                <p className="text-xs font-medium text-slate-400">Instant Hold</p>
                <p className="text-sm font-bold text-emerald-600">15-Min Lock</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Advance Deposit</p>
                <p className="text-sm font-bold text-slate-800">Only 30%</p>
              </div>
            </div>

            {/* About / Description */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[#FF6A00]" />
                About This Space
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-600 whitespace-pre-line">
                {venue.description}
              </p>
            </section>

            {/* Spaces / Auditoriums */}
            {venue.spaces && venue.spaces.length > 0 && (
              <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
                <h2 className="text-xl font-bold text-slate-900">
                  Available Rooms & Auditoriums ({venue.spaces.length})
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {venue.spaces.map((space: any) => (
                    <div
                      key={space.id}
                      className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50 hover:border-rose-300 transition"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-slate-900">{space.name}</h3>
                          <p className="mt-1 text-xs text-slate-500">{space.description}</p>
                        </div>
                        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          Max {space.capacity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Packages & Pricing */}
            {venue.packages && venue.packages.length > 0 && (
              <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
                <h2 className="text-xl font-bold text-slate-900">
                  Packages & What&apos;s Included
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  All packages include standard setup, cleaning, and power backup.
                </p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {venue.packages.map((pkg: any) => (
                    <div
                      key={pkg.id}
                      className="relative rounded-2xl border border-slate-200 p-5 bg-white shadow-xs hover:border-rose-400 transition"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-slate-900">{pkg.name}</h3>
                        <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          <Clock className="h-3 w-3" />
                          {pkg.durationMin} mins
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-500">{pkg.description}</p>

                      <div className="mt-4">
                        <span className="text-2xl font-black text-[#FF6A00]">
                          {formatInrFromPaise(pkg.pricePaise)}
                        </span>
                        <span className="text-xs text-slate-400 ml-1">all-inclusive</span>
                      </div>

                      {pkg.inclusions && pkg.inclusions.length > 0 && (
                        <div className="mt-4 border-t border-slate-100 pt-3">
                          <p className="text-xs font-semibold text-slate-700 mb-2">Package Inclusions:</p>
                          <ul className="space-y-1.5">
                            {pkg.inclusions.map((i: any) => (
                              <li key={i.id || i.label} className="flex items-center gap-2 text-xs text-slate-600">
                                <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                <span>{i.label}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Add-ons Section */}
            {venue.addons && venue.addons.length > 0 && (
              <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
                <h2 className="text-xl font-bold text-slate-900">
                  Add-on Experiences & Extras
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {venue.addons.map((a: any) => (
                    <div
                      key={a.id}
                      className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:bg-white hover:border-slate-300"
                    >
                      <p className="font-semibold text-slate-900 text-sm">{a.name}</p>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2">{a.description}</p>
                      <p className="mt-3 text-sm font-bold text-[#FF6A00]">
                        {formatInrFromPaise(a.pricePaise)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Location Map Section */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#FF6A00]" />
                Location & Accessibility
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {venue.addressLine}, {venue.locality}, {venue.city.name} — PIN {venue.pincode}
              </p>
              <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
                <VenueMap lat={venue.latitude} lng={venue.longitude} name={venue.name} />
              </div>
            </section>

            {/* Policies Section */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Info className="h-5 w-5 text-slate-600" />
                Policies & House Rules
              </h2>
              <div className="mt-4 space-y-4 text-sm text-slate-600">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <h3 className="font-semibold text-slate-900 mb-1">Cancellation Policy</h3>
                  <p className="text-xs leading-relaxed text-slate-600">{venue.cancellationPolicy}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <h3 className="font-semibold text-slate-900 mb-1">House Rules & Restrictions</h3>
                  <p className="text-xs leading-relaxed text-slate-600">{venue.houseRules}</p>
                </div>
              </div>
            </section>

            {/* Verified Reviews Section */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Customer Reviews
                  </h2>
                  <p className="text-xs text-slate-500">
                    Verified party hosts who booked through Happigo Vijayawada
                  </p>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-emerald-800">
                  <Star className="h-4 w-4 fill-emerald-600 text-emerald-600" />
                  <span className="font-bold text-sm">{Number(venue.avgRating).toFixed(1)}</span>
                  <span className="text-xs text-emerald-600">/ 5</span>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {venue.reviews && venue.reviews.length > 0 ? (
                  venue.reviews.map((r: any) => (
                    <div
                      key={r.id}
                      className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-100 font-bold text-xs text-rose-700">
                            {r.customer?.name?.[0] || "U"}
                          </div>
                          <span className="text-sm font-bold text-slate-900">
                            {r.customer?.name || "Verified Customer"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          <Star className="h-3 w-3 fill-emerald-600 text-emerald-600" />
                          {r.rating}/5
                        </div>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {r.body}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400 italic">
                    Be the first to review this venue!
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Booking Widget */}
          <div>
            <BookingPanel venue={JSON.parse(JSON.stringify(venue))} />
          </div>
        </div>
      </div>
    </div>
  );
}
