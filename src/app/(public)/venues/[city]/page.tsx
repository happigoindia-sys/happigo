import { searchVenues } from "@/lib/venues/search";
import { VenueCard } from "@/components/venues/venue-card";
import { SearchForm } from "@/components/venues/search-form";
import { EmptyState } from "@/components/ui/primitives";
import { SearchFilters } from "@/components/venues/search-filters";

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

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-semibold capitalize">Venues in {city.replace("-", " ")}</h1>
      <p className="mt-2 text-muted">{result.total} spaces matching your search</p>
      <div className="mt-6">
        <SearchForm compact />
      </div>
      <div className="mt-8 grid gap-8 md:grid-cols-[240px_1fr]">
        <SearchFilters city={city} />
        <div>
          {result.items.length === 0 ? (
            <EmptyState
              title="No venues found"
              body="Try a different occasion, guest count, or budget. Demo venues appear after you run the seed command."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {result.items.map((v: any) => (
                <VenueCard key={v.id} venue={v} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
