import Link from "next/link";
import { searchVenues } from "@/lib/venues/search";
import { VenueCard } from "@/components/venues/venue-card";
import { SearchForm } from "@/components/venues/search-form";
import { EmptyState } from "@/components/ui/primitives";
import { SearchFilters } from "@/components/venues/search-filters";
import { MapPin, SlidersHorizontal, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VenuesPage({
  params,
  searchParams,
}: {
  params: Promise<{ city: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { city } = await params;
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const cityName = city.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());

  const result = await searchVenues({
    city,
    occasion: pick("occasion"),
    guests: pick("guests") ? Number(pick("guests")) : undefined,
    maxBudgetPaise: pick("budget") ? Number(pick("budget")) * 100 : undefined,
    venueType: pick("type"),
    q: pick("q"),
    minRating: pick("rating") ? Number(pick("rating")) : undefined,
    page: pick("page") ? Number(pick("page")) : 1,
  }).catch(() => ({ items: [], total: 0, page: 1, pageSize: 12 }));

  const categoryChips = [
    { label: "All Venues", type: "" },
    { label: "Private Theatres", type: "PRIVATE_THEATRE" },
    { label: "Birthday Venues", type: "BIRTHDAY_VENUE" },
    { label: "Banquet Halls", type: "PARTY_HALL" },
    { label: "Rooftop & Lounges", type: "CELEBRATION_SPACE" },
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      {/* Top Breadcrumb & Title Hero */}
      <div className="border-b border-slate-200/80 bg-white shadow-xs">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Link href="/" className="hover:text-[#FF6A00] transition">Home</Link>
            <span>/</span>
            <span className="text-slate-600">Venues</span>
            <span>/</span>
            <span className="text-slate-900 font-semibold capitalize">{cityName}</span>
          </nav>

          <div className="mt-3 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF3E0] px-2.5 py-0.5 text-xs font-semibold text-[#FF6A00] border border-orange-200">
                  <MapPin className="h-3 w-3 text-[#FF6A00]" />
                  {cityName} Edition
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <Clock className="h-3 w-3 text-emerald-600" />
                  Instant 15-Min Hold
                </span>
              </div>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Celebration &amp; Party Spaces in {cityName}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Browse verified private theatres, banquet halls, and party spots with live slot reservation
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                {result.total} {result.total === 1 ? "Space" : "Spaces"} Available
              </span>
            </div>
          </div>

          {/* Quick Sub-Category Filter Carousel */}
          <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {categoryChips.map((chip) => {
              const active = (pick("type") || "") === chip.type;
              return (
                <Link
                  key={chip.label}
                  href={`/venues/${city}${chip.type ? `?type=${chip.type}` : ""}`}
                  className={`inline-flex shrink-0 items-center rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#FF6A00] text-white shadow-sm shadow-[#FF6A00]/25"
                      : "bg-slate-100 text-slate-700 hover:bg-[#FFF3E0] hover:text-[#FF6A00]"
                  }`}
                >
                  {chip.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Compact Search Bar */}
        <div className="mb-8">
          <SearchForm compact />
        </div>

        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          {/* Filter Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <SearchFilters city={city} />
            </div>
          </aside>

          {/* Results Grid */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="text-sm font-medium text-slate-600">
                Showing <span className="font-bold text-slate-900">{result.items.length}</span> results
              </div>
              <div className="lg:hidden">
                <details className="relative">
                  <summary className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF6A00]" />
                    Filters
                  </summary>
                  <div className="absolute right-0 top-full z-30 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                    <SearchFilters city={city} />
                  </div>
                </details>
              </div>
            </div>

            {result.items.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
                <EmptyState
                  title="No venues found for your filters"
                  body="Try adjusting your guest count, budget, or category to see more celebration spaces in Vijayawada."
                />
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((venue: any) => (
                  <VenueCard key={venue.id} venue={venue} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
