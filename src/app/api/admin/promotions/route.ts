import { z } from "zod";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { notifyUser } from "@/lib/notifications/service";
import { brandedHtml } from "@/lib/email/send";
import { AppError, ErrorCode } from "@/lib/errors";
import { formatInrFromPaise } from "@/lib/utils";

export async function GET() {
  try {
    await requireRole(["PLATFORM_ADMIN"]);
    const promotions = await prisma.venuePromotion.findMany({
      include: {
        venue: {
          select: {
            id: true,
            name: true,
            slug: true,
            locality: true,
            venueType: true,
            owner: { select: { id: true, name: true, email: true, phone: true } },
          },
        },
        requestedBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 100,
    });

    return jsonOk({ promotions });
  } catch (error) {
    return jsonError(error);
  }
}

const adminActionSchema = z.object({
  promotionId: z.string().min(1),
  action: z.enum(["APPROVE", "REJECT", "PAUSE", "RESUME"]),
  reason: z.string().trim().max(300).optional(),
  priority: z.number().int().min(1).max(100).optional(),
});

export async function POST(req: Request) {
  try {
    const admin = await requireRole(["PLATFORM_ADMIN"]);
    const body = adminActionSchema.parse(await readJson(req));

    const existing = await prisma.venuePromotion.findUnique({
      where: { id: body.promotionId },
      include: {
        venue: { include: { owner: true } },
      },
    });

    if (!existing) {
      throw new AppError(ErrorCode.NOT_FOUND, 404, "Promotion request not found.");
    }

    const now = new Date();
    let updateData: Record<string, unknown> = {
      reviewedById: admin.id,
      reviewedAt: now,
    };

    if (body.action === "APPROVE") {
      // If requested start time has already passed, start now and preserve full paid duration
      const startsAt = existing.startsAt < now ? now : existing.startsAt;
      const endsAt = new Date(startsAt.getTime() + existing.durationDays * 24 * 60 * 60 * 1000);
      updateData = {
        ...updateData,
        status: "APPROVED",
        paymentStatus: "CAPTURED",
        paidAt: existing.paidAt ?? now,
        startsAt,
        endsAt,
        priority: body.priority ?? existing.priority,
        rejectionReason: null,
      };
    } else if (body.action === "REJECT") {
      updateData = {
        ...updateData,
        status: "REJECTED",
        paymentStatus: existing.pricePaise > 0 ? "REFUNDED" : existing.paymentStatus,
        rejectionReason: body.reason || "Did not meet Happigo banner guidelines.",
      };
    } else if (body.action === "PAUSE") {
      updateData = {
        ...updateData,
        status: "PAUSED",
      };
    } else if (body.action === "RESUME") {
      updateData = {
        ...updateData,
        status: "APPROVED",
      };
    }

    const updated = await prisma.venuePromotion.update({
      where: { id: existing.id },
      data: updateData,
      include: {
        venue: { select: { id: true, name: true, slug: true, locality: true } },
      },
    });

    // If RECOMMENDED_BOOST is approved, mark venue featured so it surfaces at top
    if (body.action === "APPROVE" && existing.placement === "RECOMMENDED_BOOST") {
      await prisma.venue.update({
        where: { id: existing.venueId },
        data: { isFeatured: true },
      });
    }

    await writeAudit({
      actorId: admin.id,
      action: `PROMOTION_${body.action}`,
      entityType: "VenuePromotion",
      entityId: updated.id,
      metadata: {
        venueId: existing.venueId,
        placement: existing.placement,
        pricePaise: existing.pricePaise,
        reason: body.reason ?? null,
      },
    });

    const owner = existing.venue.owner;
    if (owner?.email) {
      await notifyUser({
        userId: owner.id,
        email: owner.email,
        type: "promotion_status",
        title: `Promotion ${body.action.toLowerCase()}d · ${existing.venue.name}`,
        body: `Your ${existing.placement.replaceAll("_", " ")} promotion (${formatInrFromPaise(existing.pricePaise)}) has been ${body.action.toLowerCase()}d.`,
        html: brandedHtml(`Promotion ${body.action}`, [
          `Venue: ${existing.venue.name}`,
          `Placement: ${existing.placement.replaceAll("_", " ")} (${existing.durationDays} days)`,
          `Amount: ${existing.billingMode === "COMMISSION_BOOST" ? `Zero upfront (+${existing.extraCommissionPct}% commission)` : formatInrFromPaise(existing.pricePaise)}`,
          body.reason ? `Admin Note: ${body.reason}` : "Your campaign is now scheduled on Happigo.",
        ]),
      }).catch(() => {});
    }

    return jsonOk({ promotion: updated });
  } catch (error) {
    return jsonError(error);
  }
}
