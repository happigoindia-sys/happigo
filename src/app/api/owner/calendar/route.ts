import { z } from "zod";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { assertVenueAccess } from "@/lib/auth/rbac";
import { blockSpace, createOfflineBooking } from "@/lib/booking/service";
import { prisma } from "@/lib/db";
import { AppError, ErrorCode } from "@/lib/errors";

const bookingSchema = z.object({
  spaceId: z.string(),
  packageId: z.string(),
  addonIds: z.array(z.string()).optional(),
  startsAt: z.string(),
  guestCount: z.number().int().positive(),
  customerName: z.string(),
  customerEmail: z.string().email(),
  customerPhone: z.string(),
  notes: z.string().optional(),
  source: z.enum(["ONLINE", "PHONE", "WALK_IN", "WHATSAPP", "EXTERNAL", "OTHER"]),
  paidAmountPaise: z.number().int().optional(),
});

const blockSchema = z.object({
  spaceId: z.string(),
  startsAt: z.string(),
  endsAt: z.string(),
  reason: z.string().optional(),
});

export async function PUT(req: Request) {
  try {
    const user = await requireUser();
    const body = blockSchema.parse(await readJson(req));
    const space = await prisma.space.findUnique({ where: { id: body.spaceId } });
    if (!space) throw new AppError(ErrorCode.SPACE_NOT_FOUND, 404);
    await assertVenueAccess(user, space.venueId, "CALENDAR");
    const block = await blockSpace({
      actorId: user.id,
      spaceId: body.spaceId,
      startsAt: new Date(body.startsAt),
      endsAt: new Date(body.endsAt),
      reason: body.reason,
    });
    return jsonOk({ block }, 201);
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireUser();
    const body = bookingSchema.parse(await readJson(req));
    const space = await prisma.space.findUnique({ where: { id: body.spaceId } });
    if (!space) throw new AppError(ErrorCode.SPACE_NOT_FOUND, 404);
    await assertVenueAccess(user, space.venueId, "OFFLINE_BOOKING");
    const booking = await createOfflineBooking({
      actorId: user.id,
      venueId: space.venueId,
      spaceId: body.spaceId,
      packageId: body.packageId,
      addonIds: body.addonIds,
      startsAt: new Date(body.startsAt),
      guestCount: body.guestCount,
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone,
      notes: body.notes,
      source: body.source,
      paidAmountPaise: body.paidAmountPaise,
    });
    return jsonOk({ booking }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
