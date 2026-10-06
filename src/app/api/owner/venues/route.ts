import { z } from "zod";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { AppError, ErrorCode } from "@/lib/errors";

const schema = z.object({
  name: z.string().min(3),
  tagline: z.string().optional(),
  description: z.string().min(20),
  venueType: z.enum(["PRIVATE_THEATRE", "PARTY_HALL", "CELEBRATION_SPACE", "BIRTHDAY_VENUE", "OTHER"]),
  locality: z.string(),
  addressLine: z.string(),
  pincode: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
  minCapacity: z.number().int(),
  maxCapacity: z.number().int(),
  recommendedCapacity: z.number().int().optional(),
  cancellationPolicy: z.string(),
  houseRules: z.string(),
  contactPhone: z.string(),
  contactEmail: z.string().email(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if (user.role !== "VENUE_OWNER" && user.role !== "PLATFORM_ADMIN") {
      throw new AppError(ErrorCode.FORBIDDEN, 403);
    }
    const body = schema.parse(await readJson(req));
    const city = await prisma.city.findFirst({ where: { slug: "vijayawada" } });
    if (!city) throw new AppError(ErrorCode.INVALID_REQUEST, 500);
    const venue = await prisma.venue.create({
      data: {
        ownerId: user.id,
        cityId: city.id,
        slug: `${slugify(body.name)}-${Date.now().toString(36)}`,
        name: body.name,
        tagline: body.tagline,
        description: body.description,
        venueType: body.venueType,
        status: "PENDING_REVIEW",
        locality: body.locality,
        addressLine: body.addressLine,
        pincode: body.pincode,
        latitude: body.latitude,
        longitude: body.longitude,
        minCapacity: body.minCapacity,
        maxCapacity: body.maxCapacity,
        recommendedCapacity: body.recommendedCapacity,
        cancellationPolicy: body.cancellationPolicy,
        houseRules: body.houseRules,
        contactPhone: body.contactPhone,
        contactEmail: body.contactEmail,
        submittedAt: new Date(),
      },
    });
    return jsonOk({ venue }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
