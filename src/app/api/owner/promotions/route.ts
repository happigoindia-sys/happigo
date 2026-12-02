import { z } from "zod";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { AppError, ErrorCode } from "@/lib/errors";
import {
  calculatePromotionTerms,
  type BillingModeKey,
  type DurationDays,
  type PlacementKey,
} from "@/lib/promotions/plans";

const createPromotionSchema = z.object({
  venueId: z.string().min(1),
  placement: z.enum(["HERO_BANNER", "RECOMMENDED_BOOST", "PREMIERE_SPOTLIGHT"]),
  billingMode: z.enum(["FIXED_PREPAID", "COMMISSION_BOOST"]).default("FIXED_PREPAID"),
  durationDays: z.union([z.literal(7), z.literal(15), z.literal(30)]),
  brandTag: z.string().trim().min(2).max(40),
  headline: z.string().trim().min(4).max(70),
  offerLine: z.string().trim().min(4).max(90),
  ctaText: z.string().trim().min(2).max(24).default("Book Slot Now"),
  footnote: z.string().trim().max(80).optional(),
  imageUrl: z.string().trim().min(1),
  startsAt: z.string().optional(),
  paymentRef: z.string().trim().max(80).optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    if (
      user.role !== "VENUE_OWNER" &&
      user.role !== "VENUE_STAFF" &&
      user.role !== "PLATFORM_ADMIN"
    ) {
      throw new AppError(ErrorCode.FORBIDDEN, 403);
    }

    const venues = await prisma.venue.findMany({
      where: user.role === "PLATFORM_ADMIN" ? undefined : { ownerId: user.id },
      include: {
        media: { where: { isPrimary: true }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    });

    const venueIds = venues.map((v) => v.id);
    const promotions = await prisma.venuePromotion.findMany({
      where:
        user.role === "PLATFORM_ADMIN"
          ? undefined
          : { venueId: { in: venueIds } },
      include: {
        venue: { select: { id: true, name: true, slug: true, locality: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return jsonOk({ venues, promotions });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if (user.role !== "VENUE_OWNER" && user.role !== "PLATFORM_ADMIN") {
      throw new AppError(ErrorCode.FORBIDDEN, 403, "Only venue owners can request promotions.");
    }

    const body = createPromotionSchema.parse(await readJson(req));

    const venue = await prisma.venue.findUnique({ where: { id: body.venueId } });
    if (!venue) {
      throw new AppError(ErrorCode.NOT_FOUND, 404, "Venue not found.");
    }
    if (user.role !== "PLATFORM_ADMIN" && venue.ownerId !== user.id) {
      throw new AppError(ErrorCode.FORBIDDEN, 403, "You do not own this venue.");
    }

    const { pricePaise, extraCommissionPct } = calculatePromotionTerms(
      body.placement as PlacementKey,
      body.billingMode as BillingModeKey,
      body.durationDays as DurationDays
    );

    // Require UPI/payment reference when choosing FIXED_PREPAID
    const hasPaymentRef = Boolean(body.paymentRef && body.paymentRef.length >= 4);
    if (body.billingMode === "FIXED_PREPAID" && !hasPaymentRef) {
      throw new AppError(
        ErrorCode.INVALID_REQUEST,
        400,
        "Please enter your UPI Transaction ID / UTR reference after completing payment."
      );
    }

    const startsAt = body.startsAt ? new Date(body.startsAt) : new Date();
    const validStart = Number.isNaN(startsAt.getTime()) ? new Date() : startsAt;
    const endsAt = new Date(validStart.getTime() + body.durationDays * 24 * 60 * 60 * 1000);

    const promotion = await prisma.venuePromotion.create({
      data: {
        venueId: venue.id,
        requestedById: user.id,
        placement: body.placement,
        billingMode: body.billingMode,
        durationDays: body.durationDays,
        pricePaise,
        extraCommissionPct,
        brandTag: body.brandTag.toUpperCase(),
        headline: body.headline,
        offerLine: body.offerLine,
        ctaText: body.ctaText,
        footnote: body.footnote || `*Sponsored promotion · ${venue.locality}, Vijayawada`,
        imageUrl: body.imageUrl,
        paymentStatus: body.billingMode === "COMMISSION_BOOST" ? "CAPTURED" : "AUTHORIZED",
        paymentRef:
          body.billingMode === "COMMISSION_BOOST"
            ? `COMMISSION_+${extraCommissionPct}%`
            : body.paymentRef,
        paidAt: hasPaymentRef ? new Date() : null,
        status: "PENDING_APPROVAL",
        startsAt: validStart,
        endsAt,
      },
      include: {
        venue: { select: { id: true, name: true, slug: true, locality: true } },
      },
    });

    await writeAudit({
      actorId: user.id,
      action: "PROMOTION_REQUESTED",
      entityType: "VenuePromotion",
      entityId: promotion.id,
      metadata: {
        venueId: venue.id,
        placement: body.placement,
        billingMode: body.billingMode,
        durationDays: body.durationDays,
        pricePaise,
        paymentRef: promotion.paymentRef,
      },
    });

    return jsonOk({ promotion }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
