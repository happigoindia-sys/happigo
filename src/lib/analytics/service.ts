import { prisma } from "@/lib/db";

export async function ownerOverview(venueId: string) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const [today, upcoming, confirmed, cancelled, revenue] = await Promise.all([
    prisma.booking.count({
      where: { venueId, startsAt: { gte: start, lt: end }, status: { in: ["CONFIRMED", "COMPLETED"] } },
    }),
    prisma.booking.findMany({
      where: { venueId, startsAt: { gte: new Date() }, status: "CONFIRMED" },
      orderBy: { startsAt: "asc" },
      take: 8,
      include: { space: true },
    }),
    prisma.booking.count({ where: { venueId, status: { in: ["CONFIRMED", "COMPLETED"] } } }),
    prisma.booking.count({ where: { venueId, status: "CANCELLED" } }),
    prisma.booking.aggregate({
      where: { venueId, status: { in: ["CONFIRMED", "COMPLETED"] } },
      _sum: { paidAmountPaise: true, totalAmountPaise: true },
    }),
  ]);

  const denom = confirmed + cancelled;
  return {
    todayBookings: today,
    upcoming,
    bookingCount: confirmed,
    cancellationRate: denom ? cancelled / denom : 0,
    revenuePaise: revenue._sum.paidAmountPaise ?? 0,
    gmvPaise: revenue._sum.totalAmountPaise ?? 0,
  };
}

export async function adminOverview() {
  const [venues, pending, customers, bookings, revenue] = await Promise.all([
    prisma.venue.count({ where: { status: "APPROVED" } }),
    prisma.venue.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.booking.count({ where: { status: { in: ["CONFIRMED", "COMPLETED"] } } }),
    prisma.booking.aggregate({
      where: { status: { in: ["CONFIRMED", "COMPLETED"] } },
      _sum: { totalAmountPaise: true, commissionAmountPaise: true, paidAmountPaise: true },
    }),
  ]);
  const cancelled = await prisma.booking.count({ where: { status: "CANCELLED" } });
  const total = bookings + cancelled;
  return {
    verifiedVenues: venues,
    pendingVenues: pending,
    customers,
    bookings,
    gmvPaise: revenue._sum.totalAmountPaise ?? 0,
    commissionPaise: revenue._sum.commissionAmountPaise ?? 0,
    revenuePaise: revenue._sum.paidAmountPaise ?? 0,
    cancellationRate: total ? cancelled / total : 0,
  };
}
