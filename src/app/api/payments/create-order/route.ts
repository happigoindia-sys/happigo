import { z } from "zod";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { AppError, ErrorCode } from "@/lib/errors";
import { createAdvanceOrder, paymentsConfigured } from "@/lib/payments/razorpay";

const schema = z.object({ bookingId: z.string() });

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await readJson(req));
    const booking = await prisma.booking.findUnique({ where: { id: body.bookingId } });
    if (!booking) throw new AppError(ErrorCode.NOT_FOUND, 404);
    if (booking.customerId !== user.id) throw new AppError(ErrorCode.FORBIDDEN, 403);
    if (new Date() > (await prisma.bookingHold.findUnique({ where: { id: booking.holdId ?? "" } }).then((h) => h?.expiresAt ?? new Date(0)))) {
      throw new AppError(ErrorCode.BOOKING_HOLD_EXPIRED, 409);
    }
    if (!paymentsConfigured()) throw new AppError(ErrorCode.PAYMENT_NOT_CONFIGURED, 503);
    const payment = await createAdvanceOrder(booking.id);
    return jsonOk({
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID,
      orderId: payment.providerOrderId,
      amount: payment.amountPaise,
      currency: payment.currency,
      bookingPublicId: booking.publicId,
    });
  } catch (error) {
    return jsonError(error);
  }
}
