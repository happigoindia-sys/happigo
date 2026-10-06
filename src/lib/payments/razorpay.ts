import crypto from "crypto";
import Razorpay from "razorpay";
import { getEnv } from "@/lib/env";
import { AppError, ErrorCode } from "@/lib/errors";
import { prisma } from "@/lib/db";
import { confirmPaidBooking, failPayment, markPaymentPending } from "@/lib/booking/service";
import { logInfo } from "@/lib/logger";

export function paymentsConfigured() {
  const env = getEnv();
  return Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
}

function client() {
  const env = getEnv();
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    throw new AppError(ErrorCode.PAYMENT_NOT_CONFIGURED, 503);
  }
  return new Razorpay({ key_id: env.RAZORPAY_KEY_ID, key_secret: env.RAZORPAY_KEY_SECRET });
}

export async function createAdvanceOrder(bookingId: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) throw new AppError(ErrorCode.NOT_FOUND, 404);
  if (!paymentsConfigured()) throw new AppError(ErrorCode.PAYMENT_NOT_CONFIGURED, 503);

  const existing = await prisma.payment.findFirst({
    where: { bookingId, kind: "ADVANCE", status: { in: ["PENDING", "AUTHORIZED"] } },
  });
  if (existing?.providerOrderId) {
    await markPaymentPending(bookingId);
    return existing;
  }

  const rz = client();
  const order = await rz.orders.create({
    amount: booking.advanceAmountPaise,
    currency: "INR",
    receipt: booking.publicId,
    notes: { bookingId: booking.id, publicId: booking.publicId },
  });

  const payment = await prisma.payment.create({
    data: {
      bookingId,
      provider: "RAZORPAY",
      providerOrderId: order.id,
      kind: "ADVANCE",
      status: "PENDING",
      amountPaise: booking.advanceAmountPaise,
      receipt: booking.publicId,
      notes: { orderId: order.id },
    },
  });
  await markPaymentPending(bookingId);
  return payment;
}

export function verifyWebhookSignature(rawBody: string, signature: string | null) {
  const secret = getEnv().RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) throw new AppError(ErrorCode.PAYMENT_VERIFICATION_FAILED, 401);
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new AppError(ErrorCode.PAYMENT_VERIFICATION_FAILED, 401);
  }
}

export async function handleRazorpayWebhook(eventId: string, eventType: string, payload: Record<string, unknown>) {
  const seen = await prisma.webhookEvent.findUnique({
    where: { provider_eventId: { provider: "RAZORPAY", eventId } },
  });
  if (seen) {
    logInfo("webhook_duplicate", { eventId, eventType });
    return { duplicate: true };
  }

  await prisma.webhookEvent.create({
    data: {
      provider: "RAZORPAY",
      eventId,
      eventType,
      payload: payload as object,
    },
  });

  const entity = (payload.payload as { payment?: { entity?: Record<string, unknown> } } | undefined)
    ?.payment?.entity;
  const orderId = typeof entity?.order_id === "string" ? entity.order_id : null;
  const paymentId = typeof entity?.id === "string" ? entity.id : null;
  const amount = typeof entity?.amount === "number" ? entity.amount : null;
  if (!orderId) return { ignored: true };

  const payment = await prisma.payment.findUnique({ where: { providerOrderId: orderId } });
  if (!payment) return { ignored: true };

  await prisma.paymentTransaction.create({
    data: {
      paymentId: payment.id,
      providerEventId: eventId,
      type: eventType,
      status: String(entity?.status ?? eventType),
      amountPaise: amount ?? payment.amountPaise,
      rawPayload: payload as object,
    },
  });

  if (eventType === "payment.captured") {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: "CAPTURED", providerPaymentId: paymentId ?? undefined },
    });
    await confirmPaidBooking(payment.bookingId, amount ?? payment.amountPaise);
  }
  if (eventType === "payment.failed") {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: "FAILED", providerPaymentId: paymentId ?? undefined },
    });
    await failPayment(payment.bookingId);
  }
  return { ok: true };
}

export async function verifyPaymentWithProvider(orderId: string, paymentId: string, signature: string) {
  const env = getEnv();
  if (!env.RAZORPAY_KEY_SECRET) throw new AppError(ErrorCode.PAYMENT_NOT_CONFIGURED, 503);
  const body = `${orderId}|${paymentId}`;
  const expected = crypto.createHmac("sha256", env.RAZORPAY_KEY_SECRET).update(body).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new AppError(ErrorCode.PAYMENT_VERIFICATION_FAILED, 400);
  }
  const rz = client();
  const remote = await rz.payments.fetch(paymentId);
  if (remote.order_id !== orderId) {
    throw new AppError(ErrorCode.PAYMENT_VERIFICATION_FAILED, 400);
  }
  if (remote.status !== "captured" && remote.status !== "authorized") {
    throw new AppError(ErrorCode.PAYMENT_VERIFICATION_FAILED, 400);
  }
  const payment = await prisma.payment.findUnique({ where: { providerOrderId: orderId } });
  if (!payment) throw new AppError(ErrorCode.NOT_FOUND, 404);
  await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: remote.status === "captured" ? "CAPTURED" : "AUTHORIZED",
      providerPaymentId: paymentId,
    },
  });
  if (remote.status === "captured") {
    await confirmPaidBooking(payment.bookingId, Number(remote.amount));
  }
  return prisma.booking.findUniqueOrThrow({ where: { id: payment.bookingId } });
}
