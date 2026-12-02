import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { adminOverview } from "@/lib/analytics/service";
import { formatInrFromPaise } from "@/lib/utils";
import { Badge, StatusBadge } from "@/components/ui/primitives";
import { AdminVenueActions } from "./admin-actions";
import { AdminPromotionActions } from "./promotion-actions";
import Image from "next/image";
import {
  Building2,
  Users,
  CalendarCheck,
  Percent,
  Banknote,
  ShieldAlert,
  Megaphone,
  MousePointerClick,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "PLATFORM_ADMIN") {
    redirect("/admin/login");
  }

  const [stats, pendingVenues, recentBookings, recentUsers, promotions] = await Promise.all([
    adminOverview(),
    prisma.venue.findMany({
      where: { status: "PENDING_REVIEW" },
      include: { owner: true, city: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.booking.findMany({
      take: 8,
      include: { venue: true, customer: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
    }),
    prisma.venuePromotion
      .findMany({
        take: 25,
        include: {
          venue: {
            select: {
              id: true,
              name: true,
              locality: true,
              owner: { select: { name: true, email: true, phone: true } },
            },
          },
        },
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      })
      .catch(() => []),
  ]);

  const pendingPromoCount = promotions.filter(
    (p) => p.status === "PENDING_APPROVAL" || p.status === "PENDING_PAYMENT"
  ).length;
  const approvedPromoRevenuePaise = promotions
    .filter((p) => p.status === "APPROVED" && p.billingMode === "FIXED_PREPAID")
    .reduce((sum, p) => sum + p.pricePaise, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">Operations & Platform Admin</h1>
        <p className="text-xs sm:text-sm text-muted">
          Oversee Vijayawada celebration venues, verify new applications, and audit revenue.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Verified Venues</span>
            <Building2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">{stats.verifiedVenues}</p>
          <p className="mt-1 text-[11px] text-muted">{stats.pendingVenues} awaiting review</p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Registered Customers</span>
            <Users className="h-4 w-4 text-accent" />
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">{stats.customers}</p>
          <p className="mt-1 text-[11px] text-muted">Across Vijayawada</p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Total GMV</span>
            <Banknote className="h-4 w-4 text-purple-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">{formatInrFromPaise(stats.gmvPaise)}</p>
          <p className="mt-1 text-[11px] text-muted">Gross platform value</p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Net Platform Commission</span>
            <Percent className="h-4 w-4 text-accent" />
          </div>
          <p className="mt-2 text-2xl font-bold text-ink">{formatInrFromPaise(stats.commissionPaise)}</p>
          <p className="mt-1 text-[11px] text-muted">Platform take</p>
        </div>
      </div>

      {/* Paid Promotions & Hero Banner Approval Queue */}
      <div className="rounded-3xl border border-line bg-surface p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Megaphone className="h-5 w-5 text-[#FF6A00]" />
            <h2 className="text-lg font-bold text-ink">
              Paid Promotions &amp; Hero Banner Approvals
            </h2>
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-[#FF6A00]">
              {pendingPromoCount} pending
            </span>
          </div>
          <div className="text-xs font-semibold text-zinc-600">
            Approved Ad Revenue:{" "}
            <span className="text-[#FF6A00] font-bold">
              {formatInrFromPaise(approvedPromoRevenuePaise)}
            </span>
          </div>
        </div>

        {promotions.length === 0 ? (
          <p className="mt-4 text-sm text-muted">
            No venue promotion requests yet. Partners can submit banner &amp; boost campaigns from{" "}
            <code className="rounded bg-stone-100 px-1.5 py-0.5 text-xs">/owner/promotions</code>.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-line">
            {promotions.map((p) => (
              <div
                key={p.id}
                className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-zinc-900 border border-line">
                    <Image
                      src={p.imageUrl}
                      alt={p.headline}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-sm text-ink">{p.headline}</h3>
                      <Badge tone={p.status === "APPROVED" ? "ok" : p.status === "REJECTED" ? "hot" : "warn"}>
                        {p.status.replaceAll("_", " ")}
                      </Badge>
                      <span className="rounded bg-orange-50 border border-orange-200 px-2 py-0.5 text-[10px] font-bold text-[#FF6A00]">
                        {p.placement.replaceAll("_", " ")}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-1">
                      Venue: <span className="text-ink font-semibold">{p.venue.name}</span> ({p.venue.locality}) ·
                      Partner: {p.venue.owner.name} ({p.venue.owner.email})
                    </p>
                    <p className="text-xs text-stone-700 mt-0.5">
                      {p.billingMode === "COMMISSION_BOOST" ? (
                        <span className="font-semibold text-emerald-700">
                          ₹0 Upfront (+{p.extraCommissionPct}% commission)
                        </span>
                      ) : (
                        <span className="font-bold text-[#FF6A00]">
                          {formatInrFromPaise(p.pricePaise)} Prepaid
                        </span>
                      )}
                      {" · "}
                      {p.durationDays} days ({new Date(p.startsAt).toLocaleDateString("en-IN")} –{" "}
                      {new Date(p.endsAt).toLocaleDateString("en-IN")})
                      {p.paymentRef ? ` · UTR/Ref: ${p.paymentRef}` : ""}
                      {" · "}
                      <span className="inline-flex items-center gap-1 font-medium text-ink">
                        <MousePointerClick className="h-3 w-3 text-[#FF6A00]" />
                        {p.clicks} clicks
                      </span>
                    </p>
                  </div>
                </div>

                <AdminPromotionActions
                  promotionId={p.id}
                  status={p.status}
                  venueName={p.venue.name}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Venue Verification Queue */}
      <div className="rounded-3xl border border-line bg-surface p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-ink">Venue Verification Queue</h2>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              {pendingVenues.length}
            </span>
          </div>
        </div>

        {pendingVenues.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No pending venues awaiting review. All caught up!</p>
        ) : (
          <div className="mt-4 divide-y divide-line">
            {pendingVenues.map((v) => (
              <div key={v.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-ink text-base">{v.name}</h3>
                    <Badge tone="warn">{v.venueType.replaceAll("_", " ")}</Badge>
                  </div>
                  <p className="text-xs text-muted mt-1">
                    Locality: <span className="text-ink font-medium">{v.locality}</span> · Owner: {v.owner.name} ({v.owner.email}) · Phone: {v.contactPhone}
                  </p>
                  <p className="text-xs text-stone-600 mt-1 max-w-2xl line-clamp-2">{v.description}</p>
                </div>

                <AdminVenueActions venueId={v.id} venueName={v.name} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Bookings & Users */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Bookings */}
        <div className="rounded-3xl border border-line bg-surface p-6 shadow-sm">
          <h2 className="text-lg font-bold text-ink">Recent Bookings</h2>
          <div className="mt-4 space-y-3">
            {recentBookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-xl bg-stone-50 p-3 text-xs">
                <div>
                  <p className="font-semibold text-ink">{b.venue.name}</p>
                  <p className="text-muted text-[11px]">
                    Guest: {b.customerName} · {b.occasion || "Event"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-ink">{formatInrFromPaise(b.totalAmountPaise)}</p>
                  <StatusBadge status={b.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Users */}
        <div className="rounded-3xl border border-line bg-surface p-6 shadow-sm">
          <h2 className="text-lg font-bold text-ink">New Registered Users</h2>
          <div className="mt-4 space-y-3">
            {recentUsers.map((u) => (
              <div key={u.id} className="flex items-center justify-between rounded-xl bg-stone-50 p-3 text-xs">
                <div>
                  <p className="font-semibold text-ink">{u.name}</p>
                  <p className="text-muted text-[11px]">{u.email}</p>
                </div>
                <div className="text-right">
                  <Badge>{u.role}</Badge>
                  <p className="text-[10px] text-muted mt-0.5">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
