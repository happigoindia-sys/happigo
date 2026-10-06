import { z } from "zod";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { assertVenueAccess } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { AppError, ErrorCode } from "@/lib/errors";

const spaceSchema = z.object({
  venueId: z.string(),
  name: z.string(),
  description: z.string(),
  capacity: z.number().int(),
  recommendedCapacity: z.number().int().optional(),
  minDurationMin: z.number().int().default(60),
  slotIntervalMin: z.number().int().default(30),
  bufferMin: z.number().int().default(15),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = spaceSchema.parse(await readJson(req));
    await assertVenueAccess(user, body.venueId, "SPACES");
    const space = await prisma.space.create({
      data: {
        venueId: body.venueId,
        name: body.name,
        slug: slugify(body.name),
        description: body.description,
        capacity: body.capacity,
        recommendedCapacity: body.recommendedCapacity,
        minDurationMin: body.minDurationMin,
        slotIntervalMin: body.slotIntervalMin,
        bufferMin: body.bufferMin,
        operatingHours: {
          create: Array.from({ length: 7 }).map((_, weekday) => ({
            weekday,
            openMinute: weekday === 0 ? 0 : 10 * 60,
            closeMinute: 22 * 60,
            isClosed: false,
          })),
        },
      },
    });
    return jsonOk({ space }, 201);
  } catch (error) {
    return jsonError(error);
  }
}

const packageSchema = z.object({
  venueId: z.string(),
  spaceId: z.string().optional(),
  name: z.string(),
  description: z.string(),
  pricePaise: z.number().int(),
  durationMin: z.number().int(),
  inclusions: z.array(z.string()).default([]),
});

export async function PUT(req: Request) {
  try {
    const user = await requireUser();
    const kind = new URL(req.url).searchParams.get("kind");
    if (kind === "addon") {
      const body = z
        .object({
          venueId: z.string(),
          name: z.string(),
          description: z.string(),
          pricePaise: z.number().int(),
        })
        .parse(await readJson(req));
      await assertVenueAccess(user, body.venueId, "ADDONS");
      const addon = await prisma.addon.create({ data: body });
      return jsonOk({ addon }, 201);
    }
    const body = packageSchema.parse(await readJson(req));
    await assertVenueAccess(user, body.venueId, "PACKAGES");
    const pkg = await prisma.package.create({
      data: {
        venueId: body.venueId,
        spaceId: body.spaceId,
        name: body.name,
        description: body.description,
        pricePaise: body.pricePaise,
        durationMin: body.durationMin,
        inclusions: { create: body.inclusions.map((label) => ({ label })) },
      },
    });
    return jsonOk({ package: pkg }, 201);
  } catch (error) {
    return jsonError(error);
  }
}

export async function GET() {
  try {
    throw new AppError(ErrorCode.INVALID_REQUEST, 400);
  } catch (error) {
    return jsonError(error);
  }
}
