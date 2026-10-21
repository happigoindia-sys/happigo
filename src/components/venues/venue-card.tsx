import Image from "next/image";
import Link from "next/link";
import { formatInrFromPaise } from "@/lib/utils";
import { Star, MapPin, Users, Sparkles, CheckCircle2, ChevronRight } from "lucide-react";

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
  venueType?: string;
  media?: { url: string; alt?: string | null }[];
  amenities?: { name: string }[];
};

export function VenueCard({ venue }: { venue: VenueCardData }) {
  const img = venue.media?.[0]?.url;
  const rating = Number(venue.avgRating) || 4.8;
  const regularPrice = Math.round(venue.startingPricePaise * 1.3);

  return (
    <Link
      href={`/venue/${venue.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl"
    >
      {/* Visual Cover Poster */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        {img ? (
          <Image
            src={img}
            alt={venue.media?.[0]?.alt ?? venue.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-400">
            <Sparkles className="h-8 w-8 text-slate-300" />
          </div>
        )}

        {/* Gradient Scrim for contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {venue.isVerified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs backdrop-blur-xs">
              <CheckCircle2 className="h-3 w-3" /> VERIFIED
            </span>
          ) : null}
          {venue.venueType ? (
            <span className="rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-xs">
              {venue.venueType.replaceAll("_", " ")}
            </span>
          ) : null}
        </div>

        {/* Bottom Image Stats (Rating & Reviews) */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
          <div className="flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-1 text-xs font-bold backdrop-blur-md shadow-xs">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{rating.toFixed(1)}</span>
            <span className="text-[11px] font-normal text-slate-300">({venue.reviewCount})</span>
          </div>

          <div className="flex items-center gap-1 rounded-full bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white backdrop-blur-xs">
            <span>INSTANT HOLD</span>
          </div>
        </div>
      </div>

      {/* Card Details */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 group-hover:text-rose-600 transition-colors line-clamp-1">
              {venue.name}
            </h3>
          </div>

          {/* Location & Capacity */}
          <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1 font-medium text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-rose-600" />
              {venue.locality}, Vijayawada
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-slate-400" />
              Up to {venue.maxCapacity} guests
            </span>
          </div>

          {/* Amenity tags */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(venue.amenities ?? []).slice(0, 3).map((a) => (
              <span
                key={a.name}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
              >
                {a.name}
              </span>
            ))}
          </div>
        </div>

        {/* Price & Action Row */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-slate-900">
                {formatInrFromPaise(venue.startingPricePaise)}
              </span>
              <span className="text-xs text-slate-400 line-through">
                {formatInrFromPaise(regularPrice)}
              </span>
            </div>
            <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wide">
              ₹0 Booking Fee · 30% Advance
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-all shadow-xs">
            <span>Book</span>
            <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      </div>
    </Link>
  );
}
