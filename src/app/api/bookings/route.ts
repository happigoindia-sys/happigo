import { z } from "zod";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { createOnlineHold } from "@/lib/booking/service";
import { prisma } from "@/lib/db";
import { AppError, ErrorCode } from "@/lib/errors";

const schema = z.object({
  spaceId: z.string(),
  packageId: z.string(),
  addonIds: z.array(z.string()).default([]),
  startsAt: z.string(),
  guestCount: z.number().int().positive(),
  occasion: z.string().optional(),
  notes: z.string().optional(),
  customerName: z.string().min(2),
  customerPhone: z.string().min(8),
  idempotencyKey: z.string().optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const bookings = await prisma.booking.findMany({
      where: { customerId: user.id },
      include: { venue: true, space: true },
      orderBy: { startsAt: "desc" },
    });
    return jsonOk({ bookings });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await readJson(req));
    const booking = await createOnlineHold({
      customerId: user.id,
      customerName: body.customerName,
      customerEmail: user.email,
      customerPhone: body.customerPhone,
      spaceId: body.spaceId,
      packageId: body.packageId,
      addonIds: body.addonIds,
      startsAt: new Date(body.startsAt),
      guestCount: body.guestCount,
      occasion: body.occasion,
      notes: body.notes,
      idempotencyKey: body.idempotencyKey ?? req.headers.get("idempotency-key") ?? undefined,
    });
    return jsonOk({ booking }, 201);
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    await requireUser();
    throw new AppError(ErrorCode.INVALID_REQUEST, 400);
  } catch (error) {
    return jsonError(error);
  }
}
