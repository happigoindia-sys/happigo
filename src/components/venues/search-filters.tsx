import Link from "next/link";
import { Filter, RotateCcw, MapPin, Tag, Star } from "lucide-react";

export function SearchFilters({ city }: { city: string }) {
  const types = [
    { type: "", label: "All Celebration Spaces" },
    { type: "PRIVATE_THEATRE", label: "Private Mini Theatres" },
    { type: "PARTY_HALL", label: "Party & Banquet Halls" },
    { type: "CELEBRATION_SPACE", label: "Rooftop & Terraces" },
    { type: "BIRTHDAY_VENUE", label: "Birthday Lounges" },
  ];

  const localities = [
    "Benz Circle",
    "Moghalrajpuram",
    "Governorpet",
    "Labbipet",
    "Auto Nagar",
    "Kanuru",
  ];

  const priceBands = [
    { budget: "350000", label: "Under ₹3,500" },
    { budget: "500000", label: "Under ₹5,000" },
    { budget: "800000", label: "Under ₹8,000" },
  ];

  return (
    <aside className="hidden space-y-6 md:block">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1.5 font-bold text-slate-900 text-sm">
          <Filter className="h-4 w-4 text-[#FF6A00]" />
          <span>Filters</span>
        </div>
        <Link
          href={`/venues/${city}`}
          className="flex items-center gap-1 text-[11px] font-semibold text-[#FF6A00] hover:underline"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </Link>
      </div>

      {/* Category Type */}
      <div>
        <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
          <Tag className="h-3.5 w-3.5 text-[#FF6A00]" />
          Venue Type
        </p>
        <div className="space-y-1.5 text-xs">
          {types.map((t) => (
            <Link
              key={t.label}
              href={`/venues/${city}${t.type ? `?venueType=${t.type}` : ""}`}
              className="block rounded-xl border border-slate-200/90 bg-white px-3 py-2 font-medium text-slate-700 hover:border-[#FF6A00] hover:bg-[#FFF3E0] hover:text-[#FF6A00] transition"
            >
              {t.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Locality Filter */}
      <div>
        <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
          <MapPin className="h-3.5 w-3.5 text-[#FF6A00]" />
          Vijayawada Hubs
        </p>
        <div className="space-y-1.5 text-xs">
          {localities.map((loc) => (
            <Link
              key={loc}
              href={`/venues/${city}?q=${encodeURIComponent(loc)}`}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-2 font-medium text-slate-700 hover:border-[#FF6A00] hover:bg-[#FFF3E0] hover:text-[#FF6A00] transition"
            >
              <MapPin className="h-3.5 w-3.5 text-[#FF6A00] shrink-0" />
              <span>{loc}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Budget Filter */}
      <div>
        <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
          Budget
        </p>
        <div className="space-y-1.5 text-xs">
          {priceBands.map((pb) => (
            <Link
              key={pb.label}
              href={`/venues/${city}?maxBudgetPaise=${pb.budget}`}
              className="block rounded-xl border border-slate-200/90 bg-white px-3 py-2 font-medium text-slate-700 hover:border-[#FF6A00] hover:bg-[#FFF3E0] hover:text-[#FF6A00] transition"
            >
              {pb.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div>
        <Link
          href={`/venues/${city}?minRating=4.8`}
          className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100/70 transition"
        >
          <span className="flex items-center gap-1.5">
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
            Top Rated (4.8+ ★)
          </span>
          <span className="text-[10px] bg-amber-200/80 px-1.5 py-0.5 rounded">Popular</span>
        </Link>
      </div>
    </aside>
  );
}
