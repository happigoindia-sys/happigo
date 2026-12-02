import { getCurrentUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { PromotionStudio } from "./promotion-studio";

export const dynamic = "force-dynamic";

export default async function OwnerPromotionsPage() {
  const user = await getCurrentUser();
  if (
    !user ||
    (user.role !== "VENUE_OWNER" &&
      user.role !== "VENUE_STAFF" &&
      user.role !== "PLATFORM_ADMIN")
  ) {
    redirect("/owner/login");
  }

  const venues = await prisma.venue.findMany({
    where: user.role === "PLATFORM_ADMIN" ? undefined : { ownerId: user.id },
    include: {
      media: { where: { isPrimary: true }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  });

  const venueIds = venues.map((v) => v.id);
  const rawPromotions =
    venueIds.length > 0
      ? await prisma.venuePromotion.findMany({
          where:
            user.role === "PLATFORM_ADMIN"
              ? undefined
              : { venueId: { in: venueIds } },
          include: {
            venue: { select: { name: true, locality: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 50,
        })
      : [];

  const venueOptions = venues.map((v) => ({
    id: v.id,
    name: v.name,
    slug: v.slug,
    locality: v.locality,
    venueType: v.venueType,
    primaryImage: v.media?.[0]?.url || "/venues/theatre_benz_circle.jpg",
  }));

  const promotions = rawPromotions.map((p) => ({
    id: p.id,
    venueId: p.venueId,
    venueName: p.venue.name,
    venueLocality: p.venue.locality,
    placement: p.placement,
    billingMode: p.billingMode,
    durationDays: p.durationDays,
    pricePaise: p.pricePaise,
    extraCommissionPct: p.extraCommissionPct,
    brandTag: p.brandTag,
    headline: p.headline,
    offerLine: p.offerLine,
    ctaText: p.ctaText,
    imageUrl: p.imageUrl,
    paymentStatus: p.paymentStatus,
    paymentRef: p.paymentRef,
    status: p.status,
    rejectionReason: p.rejectionReason,
    startsAt: p.startsAt.toISOString(),
    endsAt: p.endsAt.toISOString(),
    clicks: p.clicks,
    createdAt: p.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          Promote Your Venue on Happigo
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Book high-visibility homepage banner slots, top Recommended pins, or Premiere features. All campaigns are reviewed &amp; approved by Happigo Admin.
        </p>
      </div>

      <PromotionStudio venues={venueOptions} initialPromotions={promotions} />
    </div>
  );
}
