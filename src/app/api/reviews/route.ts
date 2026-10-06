import { z } from "zod";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { AppError, ErrorCode } from "@/lib/errors";

const schema = z.object({
  bookingId: z.string(),
  rating: z.number().int().min(1).max(5),
  body: z.string().min(10),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await readJson(req));
    const booking = await prisma.booking.findUnique({ where: { id: body.bookingId } });
    if (!booking || booking.customerId !== user.id) throw new AppError(ErrorCode.FORBIDDEN, 403);
    if (booking.status !== "COMPLETED") throw new AppError(ErrorCode.INVALID_REQUEST, 400);
    const review = await prisma.review.create({
      data: {
        bookingId: booking.id,
        venueId: booking.venueId,
        customerId: user.id,
        rating: body.rating,
        body: body.body,
        status: "PUBLISHED",
      },
    });
    const agg = await prisma.review.aggregate({
      where: { venueId: booking.venueId, status: "PUBLISHED" },
      _avg: { rating: true },
      _count: true,
    });
    await prisma.venue.update({
      where: { id: booking.venueId },
      data: {
        avgRating: agg._avg.rating ?? 0,
        reviewCount: agg._count,
      },
    });
    return jsonOk({ review }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
