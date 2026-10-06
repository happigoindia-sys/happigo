import { notFound } from "next/navigation";
import { getPublicVenue } from "@/lib/venues/search";
import { BookingPanel } from "@/components/booking/booking-panel";
import { Badge } from "@/components/ui/primitives";
import { formatInrFromPaise } from "@/lib/utils";
import Image from "next/image";
import { VenueMap } from "@/components/maps/venue-map";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const venue = await getPublicVenue(slug).catch(() => null);
  if (!venue) return { title: "Venue" };
  return {
    title: venue.name,
    description: venue.tagline ?? venue.description.slice(0, 150),
    alternates: { canonical: `/venue/${venue.slug}` },
  };
}

export default async function VenuePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const venue = await getPublicVenue(slug).catch(() => null);
  if (!venue) notFound();
  const cover = venue.media[0]?.url;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-stone-200">
            {cover ? (
              <Image src={cover} alt={venue.name} fill className="object-cover" priority sizes="80vw" />
            ) : null}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {venue.isVerified ? <Badge tone="ok">Verified</Badge> : null}
            {venue.isDemo ? <Badge>DEMO listing</Badge> : null}
            <Badge>{venue.venueType.replaceAll("_", " ")}</Badge>
          </div>
          <h1 className="mt-3 text-3xl font-semibold">{venue.name}</h1>
          <p className="mt-1 text-muted">
            {venue.locality}, {venue.city.name} · {Number(venue.avgRating).toFixed(1)} ({venue.reviewCount} reviews)
          </p>
          <p className="mt-6 max-w-3xl text-[15px] leading-7 text-stone-700">{venue.description}</p>

          <h2 className="mt-10 text-xl font-semibold">Spaces</h2>
          <div className="mt-4 grid gap-4">
            {venue.spaces.map((space: any) => (
              <div key={space.id} className="rounded-2xl border border-line bg-surface p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-medium">{space.name}</h3>
                    <p className="text-sm text-muted">{space.description}</p>
                  </div>
                  <p className="text-sm">Up to {space.capacity}</p>
                </div>
              </div>
            ))}
          </div>

          <h2 className="mt-10 text-xl font-semibold">Packages</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {venue.packages.map((pkg: any) => (
              <div key={pkg.id} className="rounded-2xl border border-line p-5">
                <p className="font-medium">{pkg.name}</p>
                <p className="mt-1 text-sm text-muted">{pkg.description}</p>
                <p className="mt-3 font-semibold">{formatInrFromPaise(pkg.pricePaise)}</p>
                <p className="text-xs text-muted">{pkg.durationMin} minutes</p>
                <ul className="mt-3 space-y-1 text-sm text-muted">
                  {pkg.inclusions.map((i: any) => (
                    <li key={i.id}>· {i.label}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <h2 className="mt-10 text-xl font-semibold">Add-ons</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {venue.addons.map((a: any) => (
              <div key={a.id} className="rounded-2xl border border-line p-4">
                <p className="font-medium">{a.name}</p>
                <p className="text-sm text-muted">{a.description}</p>
                <p className="mt-2 text-sm">{formatInrFromPaise(a.pricePaise)}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-10 text-xl font-semibold">Location</h2>
          <p className="mt-2 text-sm text-muted">
            {venue.addressLine}, {venue.city.name}
          </p>
          <VenueMap lat={venue.latitude} lng={venue.longitude} name={venue.name} />

          <h2 className="mt-10 text-xl font-semibold">Policies</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{venue.cancellationPolicy}</p>
          <p className="mt-2 text-sm leading-6 text-muted">{venue.houseRules}</p>

          <h2 className="mt-10 text-xl font-semibold">Reviews</h2>
          <div className="mt-4 space-y-4">
            {venue.reviews.map((r: any) => (
              <div key={r.id} className="border-b border-line pb-4">
                <p className="text-sm font-medium">
                  {r.customer.name} · {r.rating}/5
                </p>
                <p className="mt-1 text-sm text-muted">{r.body}</p>
              </div>
            ))}
            {venue.reviews.length === 0 ? <p className="text-sm text-muted">No verified reviews yet.</p> : null}
          </div>
        </div>
        <BookingPanel venue={JSON.parse(JSON.stringify(venue))} />
      </div>
    </div>
  );
}
