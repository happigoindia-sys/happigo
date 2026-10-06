import { jsonError, jsonOk } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { AppError, ErrorCode } from "@/lib/errors";
import { cancelBooking } from "@/lib/booking/service";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const booking = await prisma.booking.findFirst({
      where: {
        OR: [{ id }, { publicId: id }],
      },
      include: { venue: true, space: true, payments: true, addons: true, review: true },
    });
    if (!booking) throw new AppError(ErrorCode.NOT_FOUND, 404);
    if (user.role === "CUSTOMER" && booking.customerId !== user.id) {
      throw new AppError(ErrorCode.FORBIDDEN, 403);
    }
    return jsonOk({ booking });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const booking = await prisma.booking.findFirst({ where: { OR: [{ id }, { publicId: id }] } });
    if (!booking) throw new AppError(ErrorCode.NOT_FOUND, 404);
    if (user.role === "CUSTOMER" && booking.customerId !== user.id) {
      throw new AppError(ErrorCode.FORBIDDEN, 403);
    }
    const cancelled = await cancelBooking({
      bookingId: booking.id,
      actorId: user.id,
      reason: "Cancelled by user",
    });
    return jsonOk({ booking: cancelled });
  } catch (error) {
    return jsonError(error);
  }
}
