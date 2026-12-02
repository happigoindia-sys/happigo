import Image from "next/image";
import Link from "next/link";
import { formatInrFromPaise } from "@/lib/utils";
import { Star, MapPin, Users, Building2, CheckCircle2, ArrowUpRight } from "lucide-react";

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
  const rating = Number(venue.avgRating) || 4.9;
  const regularPrice = Math.round(venue.startingPricePaise * 1.35);

  return (
    <Link
      href={`/venue/${venue.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_2px_12px_-2px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-200 hover:shadow-[0_16px_36px_-6px_rgba(255,106,0,0.15)]"
    >
      {/* Visual Cover Poster */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        {img ? (
          <Image
            src={img}
            alt={venue.media?.[0]?.alt ?? venue.name}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-400">
            <Building2 className="h-8 w-8 text-slate-300" />
          </div>
        )}

        {/* Subtle vignette gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

        {/* Top Floating Badges */}
        <div className="absolute left-3.5 top-3.5 right-3.5 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-1.5">
            {venue.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-sm backdrop-blur-md">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 fill-emerald-100" />
                Verified
              </span>
            )}
            {venue.venueType && (
              <span className="rounded-full bg-slate-900/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                {venue.venueType.replaceAll("_", " ")}
              </span>
            )}
          </div>

          {/* Frosted Glass Rating Pill */}
          <div className="flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-extrabold text-slate-900 shadow-sm backdrop-blur-md">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{rating.toFixed(1)}</span>
            <span className="text-[10px] font-medium text-slate-400">({venue.reviewCount})</span>
          </div>
        </div>

        {/* Bottom Tag over Image */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase text-white backdrop-blur-md">
            ⚡ 15-Min Hold
          </span>
          <span className="text-[11px] font-medium text-slate-200">
            Up to {venue.maxCapacity} guests
          </span>
        </div>
      </div>

      {/* Card Details Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#FF6A00] transition-colors line-clamp-1">
              {venue.name}
            </h3>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400 group-hover:bg-[#FFF3E0] group-hover:text-[#FF6A00] transition">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>

          {/* Location */}
          <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <MapPin className="h-3.5 w-3.5 text-[#FF6A00] shrink-0" />
            <span className="truncate">{venue.locality}, Vijayawada</span>
          </div>

          {/* Amenity tags */}
          {venue.amenities && venue.amenities.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {venue.amenities.slice(0, 3).map((amenity, idx) => (
                <span
                  key={idx}
                  className="rounded-lg bg-slate-100/80 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                >
                  {amenity.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Pricing Footer */}
        <div className="mt-5 flex items-baseline justify-between border-t border-slate-100 pt-3.5">
          <div>
            <span className="text-[11px] font-medium text-slate-400">Package starting from</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-extrabold text-slate-900">
                {formatInrFromPaise(venue.startingPricePaise)}
              </span>
              <span className="text-xs text-slate-400 line-through">
                {formatInrFromPaise(regularPrice)}
              </span>
            </div>
          </div>

          <div className="text-right">
            <span className="inline-flex rounded-lg bg-[#FFF3E0] px-2.5 py-1 text-xs font-bold text-[#FF6A00] group-hover:bg-[#FF6A00] group-hover:text-white transition">
              Book Slot
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
