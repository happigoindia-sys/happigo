import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/primitives";
import { formatInrFromPaise } from "@/lib/utils";

export type VenueCardData = {
  slug: string;
  name: string;
  locality: string;
  avgRating: number | string | { toString(): string } | any;
  reviewCount: number;
  maxCapacity: number;
  startingPricePaise: number;
  isVerified: boolean;
  isDemo?: boolean;
  media?: { url: string; alt?: string | null }[];
  amenities?: { name: string }[];
};

export function VenueCard({ venue }: { venue: VenueCardData }) {
  const img = venue.media?.[0]?.url;
  return (
    <Link
      href={`/venue/${venue.slug}`}
      className="group overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow)]"
    >
      <div className="relative aspect-[4/3] bg-stone-200">
        {img ? (
          <Image src={img} alt={venue.media?.[0]?.alt ?? venue.name} fill className="object-cover" sizes="(max-width:768px) 100vw, 33vw" />
        ) : null}
        <div className="absolute left-3 top-3 flex gap-2">
          {venue.isVerified ? <Badge tone="ok">Verified</Badge> : null}
          {venue.isDemo ? <Badge>DEMO</Badge> : null}
        </div>
      </div>
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-medium leading-tight">{venue.name}</h3>
            <p className="text-sm text-muted">{venue.locality}, Vijayawada</p>
          </div>
          <p className="text-sm">
            {Number(venue.avgRating).toFixed(1)}{" "}
            <span className="text-muted">({venue.reviewCount})</span>
          </p>
        </div>
        <p className="text-sm text-muted">Up to {venue.maxCapacity} guests</p>
        <div className="flex flex-wrap gap-1">
          {(venue.amenities ?? []).slice(0, 3).map((a) => (
            <Badge key={a.name}>{a.name}</Badge>
          ))}
        </div>
        <div className="flex items-center justify-between pt-1">
          <p className="text-sm">
            From <span className="font-semibold">{formatInrFromPaise(venue.startingPricePaise)}</span>
          </p>
          <span className="text-sm text-accent group-hover:underline">View details</span>
        </div>
      </div>
    </Link>
  );
}
