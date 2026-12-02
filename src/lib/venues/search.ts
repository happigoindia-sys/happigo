import { Prisma, VenueStatus } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function searchVenues(input: {
  city?: string;
  occasion?: string;
  guests?: number;
  maxBudgetPaise?: number;
  venueType?: string;
  q?: string;
  date?: string;
  minRating?: number;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, input.page ?? 1);
  const pageSize = Math.min(24, input.pageSize ?? 12);

  try {
    const where: Prisma.VenueWhereInput = {
      status: VenueStatus.APPROVED,
      isDemo: undefined,
    };
    if (input.city) {
      where.city = { slug: input.city };
    }
    if (input.venueType) {
      where.venueType = input.venueType as Prisma.EnumVenueTypeFilter["equals"];
    }
    if (input.guests) {
      where.maxCapacity = { gte: input.guests };
    }
    if (input.maxBudgetPaise) {
      where.startingPricePaise = { lte: input.maxBudgetPaise };
    }
    if (input.minRating) {
      where.avgRating = { gte: input.minRating };
    }
    if (input.q) {
      where.OR = [
        { name: { contains: input.q, mode: "insensitive" } },
        { locality: { contains: input.q, mode: "insensitive" } },
        { description: { contains: input.q, mode: "insensitive" } },
      ];
    }
    if (input.occasion) {
      where.occasions = { some: { occasion: { slug: input.occasion } } };
    }

    const [total, items] = await Promise.all([
      prisma.venue.count({ where }),
      prisma.venue.findMany({
        where,
        include: {
          city: true,
          media: { where: { isPrimary: true }, take: 1 },
          amenities: true,
          spaces: { where: { status: "ACTIVE" }, select: { id: true } },
        },
        orderBy: [{ isFeatured: "desc" }, { avgRating: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return { total, page, pageSize, items };
  } catch (err) {
    console.error("searchVenues error:", err);
    return { total: 0, page: 1, pageSize, items: [] };
  }
}

export async function getPublicVenue(slug: string) {
  try {
    const venue = await prisma.venue.findFirst({
      where: { slug, status: "APPROVED" },
      include: {
        city: true,
        media: { orderBy: { sortOrder: "asc" } },
        amenities: true,
        occasions: { include: { occasion: true } },
        spaces: {
          where: { status: "ACTIVE" },
          include: {
            media: { orderBy: { sortOrder: "asc" } },
            packages: { where: { isActive: true }, include: { inclusions: true } },
          },
          orderBy: { displayOrder: "asc" },
        },
        packages: { where: { isActive: true }, include: { inclusions: true, media: true } },
        addons: { where: { isActive: true }, include: { media: true } },
        reviews: {
          where: { status: "PUBLISHED" },
          include: { customer: { select: { name: true } }, media: true },
          orderBy: { createdAt: "desc" },
          take: 20,
        },
      },
    });

    return venue;
  } catch (err) {
    console.error("getPublicVenue error:", err);
    return null;
  }
}
