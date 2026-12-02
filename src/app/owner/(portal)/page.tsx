import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { ownerOverview } from "@/lib/analytics/service";
import Link from "next/link";
import { Button, StatusBadge } from "@/components/ui/primitives";
import { formatInrFromPaise } from "@/lib/utils";
import {
  Calendar,
  Users,
  DollarSign,
  Building,
  TrendingUp,
  ExternalLink,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OwnerDashboardPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "VENUE_OWNER" && user.role !== "VENUE_STAFF")) {
    redirect("/owner/login");
  }

  const venues = await prisma.venue.findMany({
    where: { ownerId: user.id },
    include: {
      spaces: true,
      bookings: {
        where: { startsAt: { gte: new Date() } },
        orderBy: { startsAt: "asc" },
        take: 5,
        include: { space: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const primaryVenue = venues[0];
  const stats = primaryVenue
    ? await ownerOverview(primaryVenue.id).catch(() => null)
    : null;

  return (
    <div className="space-y-8">
      {/* Top Welcome */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">Partner Dashboard</h1>
          <p className="text-xs sm:text-sm text-muted">
            Manage your Vijayawada celebration venues, calendar slots, and upcoming bookings.
          </p>
        </div>
        <Link
          href="/owner/promotions"
          className="inline-flex items-center justify-center rounded-xl bg-[#FF6A00] hover:bg-[#E65100] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition whitespace-nowrap"
        >
          Promote on Homepage Banner
        </Link>
      </div>

      {venues.length === 0 ? (
        <div className="rounded-3xl border border-line bg-surface p-12 text-center">
          <Building className="mx-auto h-12 w-12 text-muted" />
          <h2 className="mt-4 text-xl font-semibold">No Venues Listed Yet</h2>
          <p className="mt-2 text-sm text-muted max-w-md mx-auto">
            You don't have any registered celebration spaces under your owner profile.
          </p>
        </div>
      ) : (
        <>
          {/* Key Metrics */}
          {stats ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">Today's Bookings</span>
                  <Calendar className="h-4 w-4 text-accent" />
                </div>
                <p className="mt-2 text-2xl font-bold text-ink">{stats.todayBookings}</p>
                <p className="mt-1 text-[11px] text-muted">Scheduled for today</p>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">Confirmed Events</span>
                  <Users className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-bold text-ink">{stats.bookingCount}</p>
                <p className="mt-1 text-[11px] text-muted">Total confirmed</p>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">Total Advance Collected</span>
                  <DollarSign className="h-4 w-4 text-accent" />
                </div>
                <p className="mt-2 text-2xl font-bold text-ink">{formatInrFromPaise(stats.revenuePaise)}</p>
                <p className="mt-1 text-[11px] text-muted">Direct paid revenue</p>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">Gross Booking Value</span>
                  <TrendingUp className="h-4 w-4 text-purple-600" />
                </div>
                <p className="mt-2 text-2xl font-bold text-ink">{formatInrFromPaise(stats.gmvPaise)}</p>
                <p className="mt-1 text-[11px] text-muted">Estimated GMV</p>
              </div>
            </div>
          ) : null}

          {/* Venues Grid */}
          <div>
            <h2 className="text-lg font-bold text-ink">Your Listed Properties</h2>
            <div className="mt-4 grid gap-5 md:grid-cols-2">
              {venues.map((venue) => (
                <div key={venue.id} className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-base text-ink">{venue.name}</h3>
                        <StatusBadge status={venue.status} />
                      </div>
                      <p className="text-xs text-muted mt-1">
                        {venue.locality}, Vijayawada · {venue.venueType.replaceAll("_", " ")}
                      </p>
                    </div>
                    {venue.status === "APPROVED" ? (
                      <Link
                        href={`/venue/${venue.slug}`}
                        target="_blank"
                        className="text-muted hover:text-accent"
                        title="View Live Listing"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                    ) : null}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-stone-700">
                      {venue.spaces.length} spaces / screens
                    </span>
                    <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-stone-700">
                      {venue.minCapacity} - {venue.maxCapacity} guests
                    </span>
                    <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-stone-700">
                      From {formatInrFromPaise(venue.startingPricePaise)}
                    </span>
                  </div>

                  {/* Upcoming bookings preview */}
                  <div className="mt-5 border-t border-line pt-4">
                    <p className="text-xs font-semibold text-stone-700 mb-2">Upcoming Reservations</p>
                    {venue.bookings.length === 0 ? (
                      <p className="text-xs text-muted">No upcoming bookings scheduled.</p>
                    ) : (
                      <div className="space-y-2">
                        {venue.bookings.map((b) => (
                          <div
                            key={b.id}
                            className="flex items-center justify-between rounded-xl bg-stone-50 p-2.5 text-xs"
                          >
                            <div>
                              <span className="font-medium text-ink">{b.customerName}</span>
                              <span className="text-muted ml-2">({b.guestCount} guests)</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-stone-600">
                                {new Date(b.startsAt).toLocaleDateString("en-IN", {
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                              <StatusBadge status={b.status} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
