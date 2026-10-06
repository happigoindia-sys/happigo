import { prisma } from "@/lib/db";
import { SearchForm } from "@/components/venues/search-form";
import { VenueCard } from "@/components/venues/venue-card";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let featured: Awaited<ReturnType<typeof prisma.venue.findMany>> = [];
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

  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 pb-8 pt-14">
        <p className="text-xs uppercase tracking-[0.2em] text-accent">Vijayawada</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">
          Find the perfect place to celebrate.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Birthday venues, private theatres, and small celebration spaces — with real availability, clear packages, and verified reviews.
        </p>
        <div className="mt-8">
          <SearchForm />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-semibold">Featured venues</h2>
          <Link href="/venues/vijayawada" className="text-sm text-accent">
            See all
          </Link>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {featured.map((v) => (
            <VenueCard key={v.id} venue={v} />
          ))}
        </div>
        {featured.length === 0 ? (
          <p className="mt-6 text-sm text-muted">
            No venues yet. Run database migrations and seed demo data to populate Vijayawada listings.
          </p>
        ) : null}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-semibold">Popular categories</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["Private theatres", "/venues/vijayawada/private-theatres"],
            ["Party halls", "/venues/vijayawada/party-halls"],
            ["Birthday venues", "/venues/vijayawada"],
          ].map(([label, href]) => (
            <Link key={href} href={href} className="rounded-3xl border border-line bg-surface p-6">
              <p className="text-lg font-medium">{label}</p>
              <p className="mt-2 text-sm text-muted">Bookable spaces in Vijayawada</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-semibold">How it works</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["Search", "Filter by occasion, guests, date, and budget."],
            ["Compare", "See packages, add-ons, capacity, and live availability."],
            ["Book", "Hold the slot, pay the advance, get a confirmed booking ID."],
          ].map(([t, d], i) => (
            <div key={t} className="rounded-3xl bg-surface p-6">
              <p className="text-xs text-accent">0{i + 1}</p>
              <p className="mt-2 text-lg font-medium">{t}</p>
              <p className="mt-2 text-sm text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
