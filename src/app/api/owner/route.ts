import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { assertVenueAccess } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db";
import { ownerOverview } from "@/lib/analytics/service";
import { z } from "zod";

async function venueForOwner() {
  const user = await requireUser();
  if (user.role === "PLATFORM_ADMIN") {
    const venue = await prisma.venue.findFirst({ orderBy: { createdAt: "asc" } });
    return { user, venue };
  }
  if (user.role === "VENUE_OWNER") {
    const venue = await prisma.venue.findFirst({ where: { ownerId: user.id } });
    return { user, venue };
  }
  const staff = await prisma.venueStaff.findFirst({
    where: { userId: user.id, isActive: true },
  });
  const venue = staff
    ? await prisma.venue.findUnique({ where: { id: staff.venueId } })
    : null;
  return { user, venue };
}

export async function GET(req: Request) {
  try {
    const { user, venue } = await venueForOwner();
    if (!venue) return jsonOk({ venue: null, overview: null });
    await assertVenueAccess(user, venue.id, "ANALYTICS");
    const url = new URL(req.url);
    const view = url.searchParams.get("view") ?? "overview";
    if (view === "overview") {
      return jsonOk({ venue, overview: await ownerOverview(venue.id) });
    }
    if (view === "calendar") {
      const from = new Date(url.searchParams.get("from") ?? Date.now());
      const to = new Date(url.searchParams.get("to") ?? Date.now() + 7 * 86400000);
      const occupancies = await prisma.spaceOccupancy.findMany({
        where: { space: { venueId: venue.id }, status: "ACTIVE", startsAt: { lt: to }, endsAt: { gt: from } },
        include: { booking: true, blockedSlot: true, space: true },
        orderBy: { startsAt: "asc" },
      });
      const spaces = await prisma.space.findMany({ where: { venueId: venue.id } });
      return jsonOk({ venue, spaces, occupancies });
    }
    if (view === "bookings") {
      const bookings = await prisma.booking.findMany({
        where: { venueId: venue.id },
        include: { space: true },
        orderBy: { startsAt: "desc" },
        take: 100,
      });
      return jsonOk({ venue, bookings });
    }
    if (view === "customers") {
      await assertVenueAccess(user, venue.id, "CUSTOMERS");
      const bookings = await prisma.booking.findMany({
        where: { venueId: venue.id },
        distinct: ["customerEmail"],
        orderBy: { createdAt: "desc" },
        take: 200,
      });
      return jsonOk({ venue, customers: bookings });
    }
    if (view === "payments") {
      await assertVenueAccess(user, venue.id, "PAYMENTS");
      const payments = await prisma.payment.findMany({
        where: { booking: { venueId: venue.id } },
        include: { booking: true },
        orderBy: { createdAt: "desc" },
        take: 100,
      });
      return jsonOk({ venue, payments });
    }
    if (view === "staff") {
      const staff = await prisma.venueStaff.findMany({
        where: { venueId: venue.id },
        include: { user: true, permissions: true },
      });
      return jsonOk({ venue, staff });
    }
    return jsonOk({ venue });
  } catch (error) {
    return jsonError(error);
  }
}

const staffSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  password: z.string().min(10),
  permissions: z.array(z.string()),
});

export async function POST(req: Request) {
  try {
    const { user, venue } = await venueForOwner();
    if (!venue) throw new Error("No venue");
    if (user.role !== "VENUE_OWNER" && user.role !== "PLATFORM_ADMIN") {
      throw new Error("forbidden");
    }
    const body = staffSchema.parse(await readJson(req));
    const bcrypt = await import("@/lib/auth/password");
    const existing = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    const staffUser =
      existing ??
      (await prisma.user.create({
        data: {
          email: body.email.toLowerCase(),
          name: body.name,
          role: "VENUE_STAFF",
          passwordHash: await bcrypt.hashPassword(body.password),
        },
      }));
    const membership = await prisma.venueStaff.upsert({
      where: { venueId_userId: { venueId: venue.id, userId: staffUser.id } },
      update: { isActive: true },
      create: { venueId: venue.id, userId: staffUser.id },
    });
    await prisma.staffPermissionGrant.deleteMany({ where: { venueStaffId: membership.id } });
    await prisma.staffPermissionGrant.createMany({
      data: body.permissions.map((permission) => ({
        venueStaffId: membership.id,
        permission: permission as never,
      })),
    });
    return jsonOk({ ok: true }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
