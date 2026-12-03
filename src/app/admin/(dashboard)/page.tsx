import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { adminOverview } from "@/lib/analytics/service";
import { AdminConsole } from "./admin-console";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "PLATFORM_ADMIN") {
    redirect("/admin/login");
  }
  if (user.mustChangePassword) {
    return null;
  }

  const [stats, venues, promotions, bookings, users, tickets, auditLogs] = await Promise.all([
    adminOverview(),
    prisma.venue.findMany({
      include: {
        owner: { select: { name: true, email: true } },
        media: { where: { isPrimary: true }, take: 1 },
        _count: { select: { bookings: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.venuePromotion
      .findMany({
        include: {
          venue: {
            select: {
              id: true,
              name: true,
              locality: true,
              owner: { select: { name: true, email: true } },
            },
          },
        },
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
        take: 50,
      })
      .catch(() => []),
    prisma.booking.findMany({
      include: {
        venue: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        emailVerified: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.supportTicket
      .findMany({
        include: {
          customer: { select: { name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      })
      .catch(() => []),
    prisma.auditLog
      .findMany({
        include: { actor: { select: { email: true } } },
        orderBy: { createdAt: "desc" },
        take: 40,
      })
      .catch(() => []),
  ]);

  const pendingPromos = promotions.filter(
    (p) => p.status === "PENDING_APPROVAL" || p.status === "PENDING_PAYMENT"
  ).length;
  const approvedPromoRevenuePaise = promotions
    .filter((p) => p.status === "APPROVED" && p.billingMode === "FIXED_PREPAID")
    .reduce((sum, p) => sum + p.pricePaise, 0);
  const openTickets = tickets.filter(
    (t) => t.status === "OPEN" || t.status === "IN_PROGRESS"
  ).length;

  return (
    <AdminConsole
      currentAdminId={user.id}
      stats={{
        verifiedVenues: stats.verifiedVenues,
        pendingVenues: stats.pendingVenues,
        customers: stats.customers,
        gmvPaise: stats.gmvPaise,
        commissionPaise: stats.commissionPaise,
        approvedPromoRevenuePaise,
        pendingPromos,
        openTickets,
      }}
      venues={venues.map((v) => ({
        id: v.id,
        name: v.name,
        slug: v.slug,
        venueType: v.venueType,
        locality: v.locality,
        status: v.status,
        isFeatured: v.isFeatured,
        isVerified: v.isVerified,
        startingPricePaise: v.startingPricePaise,
        minCapacity: v.minCapacity,
        maxCapacity: v.maxCapacity,
        ownerName: v.owner.name,
        ownerEmail: v.owner.email,
        primaryImage: v.media?.[0]?.url || "/venues/theatre_benz_circle.jpg",
        bookingsCount: v._count.bookings,
        createdAt: v.createdAt.toISOString(),
      }))}
      promotions={promotions.map((p) => ({
        id: p.id,
        venueId: p.venueId,
        venueName: p.venue.name,
        venueLocality: p.venue.locality,
        ownerName: p.venue.owner.name,
        ownerEmail: p.venue.owner.email,
        placement: p.placement,
        billingMode: p.billingMode,
        durationDays: p.durationDays,
        pricePaise: p.pricePaise,
        extraCommissionPct: p.extraCommissionPct,
        headline: p.headline,
        offerLine: p.offerLine,
        imageUrl: p.imageUrl,
        paymentRef: p.paymentRef,
        status: p.status,
        startsAt: p.startsAt.toISOString(),
        endsAt: p.endsAt.toISOString(),
        clicks: p.clicks,
      }))}
      bookings={bookings.map((b) => ({
        id: b.id,
        publicId: b.publicId,
        venueName: b.venue.name,
        customerName: b.customerName,
        customerEmail: b.customerEmail,
        customerPhone: b.customerPhone,
        occasion: b.occasion,
        guestCount: b.guestCount,
        startsAt: b.startsAt.toISOString(),
        totalAmountPaise: b.totalAmountPaise,
        paidAmountPaise: b.paidAmountPaise,
        status: b.status,
      }))}
      users={users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        status: u.status,
        verified: Boolean(u.emailVerified),
        createdAt: u.createdAt.toISOString(),
      }))}
      tickets={tickets.map((t) => ({
        id: t.id,
        subject: t.subject,
        body: t.body,
        status: t.status,
        customerName: t.customer?.name || "Customer",
        customerEmail: t.customer?.email || "",
        createdAt: t.createdAt.toISOString(),
      }))}
      auditLogs={auditLogs.map((l) => ({
        id: l.id,
        action: l.action,
        entityType: l.entityType,
        entityId: l.entityId,
        actorEmail: l.actor?.email ?? null,
        createdAt: l.createdAt.toISOString(),
      }))}
    />
  );
}
