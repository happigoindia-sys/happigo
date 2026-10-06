import { z } from "zod";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { adminOverview } from "@/lib/analytics/service";
import { notifyUser } from "@/lib/notifications/service";
import { brandedHtml } from "@/lib/email/send";
import { VenueStatus } from "@prisma/client";

export async function GET(req: Request) {
  try {
    await requireRole(["PLATFORM_ADMIN"]);
    const url = new URL(req.url);
    const view = url.searchParams.get("view") ?? "overview";
    if (view === "overview") return jsonOk(await adminOverview());
    if (view === "venues") {
      const venues = await prisma.venue.findMany({
        include: { owner: true, city: true },
        orderBy: { createdAt: "desc" },
      });
      return jsonOk({ venues });
    }
    if (view === "users") {
      const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
      return jsonOk({ users });
    }
    if (view === "bookings") {
      const bookings = await prisma.booking.findMany({
        include: { venue: true, space: true },
        orderBy: { createdAt: "desc" },
        take: 200,
      });
      return jsonOk({ bookings });
    }
    if (view === "payments") {
      const payments = await prisma.payment.findMany({
        include: { booking: true },
        orderBy: { createdAt: "desc" },
        take: 200,
      });
      return jsonOk({ payments });
    }
    if (view === "reviews") {
      const reviews = await prisma.review.findMany({
        include: { venue: true, customer: true },
        orderBy: { createdAt: "desc" },
      });
      return jsonOk({ reviews });
    }
    if (view === "tickets") {
      const tickets = await prisma.supportTicket.findMany({ orderBy: { createdAt: "desc" } });
      return jsonOk({ tickets });
    }
    if (view === "disputes") {
      const disputes = await prisma.dispute.findMany({ include: { booking: true }, orderBy: { createdAt: "desc" } });
      return jsonOk({ disputes });
    }
    if (view === "audit") {
      const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
      return jsonOk({ logs });
    }
    if (view === "commissions") {
      const configs = await prisma.commissionConfig.findMany();
      return jsonOk({ configs });
    }
    return jsonOk({});
  } catch (error) {
    return jsonError(error);
  }
}

const decision = z.object({
  venueId: z.string(),
  status: z.enum(["APPROVED", "REJECTED", "CHANGES_REQUESTED", "SUSPENDED"]),
  reason: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const admin = await requireRole(["PLATFORM_ADMIN"]);
    const body = decision.parse(await readJson(req));
    const venue = await prisma.venue.update({
      where: { id: body.venueId },
      data: {
        status: body.status as VenueStatus,
        isVerified: body.status === "APPROVED",
        approvedAt: body.status === "APPROVED" ? new Date() : undefined,
        rejectionReason: body.reason,
      },
      include: { owner: true },
    });
    await writeAudit({
      actorId: admin.id,
      action: `VENUE_${body.status}`,
      entityType: "Venue",
      entityId: venue.id,
      metadata: { reason: body.reason ?? null },
    });
    await notifyUser({
      userId: venue.ownerId,
      email: venue.owner.email,
      type: "venue_status",
      title: `Venue ${body.status.toLowerCase().replace("_", " ")}`,
      body: `${venue.name} is now ${body.status}.`,
      html: brandedHtml(`Venue ${body.status}`, [
        `${venue.name} was updated by Party Venue operations.`,
        body.reason ?? "",
      ]),
    });
    return jsonOk({ venue });
  } catch (error) {
    return jsonError(error);
  }
}
