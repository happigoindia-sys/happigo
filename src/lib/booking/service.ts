import {
  BookingSource,
  BookingStatus,
  PaymentStatus,
  type Prisma,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { AppError, ErrorCode } from "@/lib/errors";
import { getEnv } from "@/lib/env";
import { bookingPublicId, holdToken } from "@/lib/ids";
import { writeAudit } from "@/lib/audit";
import { assertSlotBookable, expireHoldsForSpace } from "@/lib/availability/engine";
import { computePricing } from "@/lib/booking/pricing";
import { occupancyWindow } from "@/lib/availability/slots";
import { notifyBookingEvent } from "@/lib/notifications/service";

const DEFAULT_ADVANCE_BPS = 5000;

async function commissionBps(venueId: string) {
  const row = await prisma.commissionConfig.findUnique({ where: { venueId } });
  if (row?.isActive) return row.bps;
  const global = await prisma.commissionConfig.findFirst({
    where: { venueId: null, isActive: true },
  });
  return global?.bps ?? getEnv().PLATFORM_COMMISSION_BPS;
}

export async function createOnlineHold(input: {
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  spaceId: string;
  packageId: string;
  addonIds: string[];
  startsAt: Date;
  guestCount: number;
  occasion?: string;
  notes?: string;
  idempotencyKey?: string;
}) {
  if (input.idempotencyKey) {
    const existing = await prisma.booking.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
    });
    if (existing) return existing;
  }

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT id FROM "Space" WHERE id = ${input.spaceId} FOR UPDATE`;
    const space = await tx.space.findUnique({
      where: { id: input.spaceId },
      include: { venue: true },
    });
    if (!space) throw new AppError(ErrorCode.SPACE_NOT_FOUND, 404);
    if (space.venue.status !== "APPROVED") {
      throw new AppError(ErrorCode.VENUE_NOT_APPROVED, 403);
    }
    const pkg = await tx.package.findFirst({
      where: {
        id: input.packageId,
        venueId: space.venueId,
        isActive: true,
        OR: [{ spaceId: space.id }, { spaceId: null }],
      },
      include: { inclusions: true },
    });
    if (!pkg) throw new AppError(ErrorCode.INVALID_REQUEST, 400);

    const addons = await tx.addon.findMany({
      where: { id: { in: input.addonIds }, venueId: space.venueId, isActive: true },
    });
    if (addons.length !== input.addonIds.length) {
      throw new AppError(ErrorCode.INVALID_REQUEST, 400);
    }

    await expireHoldsForSpace(tx, space.id);
    const window = await assertSlotBookable(tx, {
      spaceId: space.id,
      startsAt: input.startsAt,
      durationMin: pkg.durationMin,
      bufferMin: space.bufferMin,
    });

    const cBps = await commissionBps(space.venueId);
    const pricing = computePricing({
      packageAmountPaise: pkg.pricePaise,
      addonAmountsPaise: addons.map((a) => a.pricePaise),
      advanceBps: DEFAULT_ADVANCE_BPS,
      commissionBps: cBps,
    });

    const expiresAt = new Date(Date.now() + getEnv().BOOKING_HOLD_MINUTES * 60_000);
    const hold = await tx.bookingHold.create({
      data: {
        token: holdToken(),
        spaceId: space.id,
        customerId: input.customerId,
        startsAt: window.startsAt,
        endsAt: window.bufferEndsAt,
        expiresAt,
      },
    });

    const booking = await tx.booking.create({
      data: {
        publicId: bookingPublicId(),
        customerId: input.customerId,
        venueId: space.venueId,
        spaceId: space.id,
        packageId: pkg.id,
        holdId: hold.id,
        status: "HELD",
        source: "ONLINE",
        guestCount: input.guestCount,
        occasion: input.occasion,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        notes: input.notes,
        startsAt: window.startsAt,
        endsAt: window.endsAt,
        bufferEndsAt: window.bufferEndsAt,
        packageSnapshot: {
          id: pkg.id,
          name: pkg.name,
          description: pkg.description,
          pricePaise: pkg.pricePaise,
          durationMin: pkg.durationMin,
          inclusions: pkg.inclusions.map((i) => i.label),
        },
        addonsSnapshot: addons.map((a) => ({
          id: a.id,
          name: a.name,
          pricePaise: a.pricePaise,
        })),
        pricingSnapshot: pricing,
        packageAmountPaise: pricing.packageAmountPaise,
        addonsAmountPaise: pricing.addonsAmountPaise,
        feesAmountPaise: pricing.feesAmountPaise,
        totalAmountPaise: pricing.totalAmountPaise,
        advanceAmountPaise: pricing.advanceAmountPaise,
        remainingAmountPaise: pricing.remainingAmountPaise,
        paymentStatus: "PENDING",
        commissionBps: cBps,
        commissionAmountPaise: pricing.commissionAmountPaise,
        createdById: input.customerId,
        idempotencyKey: input.idempotencyKey,
        items: {
          create: [
            {
              label: pkg.name,
              amountPaise: pkg.pricePaise,
              snapshot: { type: "package", id: pkg.id },
            },
          ],
        },
        addons: {
          create: addons.map((a) => ({
            addonId: a.id,
            name: a.name,
            pricePaise: a.pricePaise,
            snapshot: { id: a.id, name: a.name, pricePaise: a.pricePaise },
          })),
        },
      },
    });

    await tx.spaceOccupancy.create({
      data: {
        spaceId: space.id,
        startsAt: window.startsAt,
        endsAt: window.bufferEndsAt,
        kind: "HOLD",
        status: "ACTIVE",
        bookingId: booking.id,
        holdId: hold.id,
        expiresAt,
      },
    });

    return booking;
  });
}

export async function createOfflineBooking(input: {
  actorId: string;
  venueId: string;
  spaceId: string;
  packageId: string;
  addonIds?: string[];
  startsAt: Date;
  guestCount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes?: string;
  source: BookingSource;
  paymentStatus?: PaymentStatus;
  paidAmountPaise?: number;
}) {
  const booking = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT id FROM "Space" WHERE id = ${input.spaceId} FOR UPDATE`;
    const space = await tx.space.findFirst({
      where: { id: input.spaceId, venueId: input.venueId },
      include: { venue: true },
    });
    if (!space) throw new AppError(ErrorCode.SPACE_NOT_FOUND, 404);
    const pkg = await tx.package.findFirst({
      where: { id: input.packageId, venueId: input.venueId, isActive: true },
      include: { inclusions: true },
    });
    if (!pkg) throw new AppError(ErrorCode.INVALID_REQUEST, 400);
    const addons = await tx.addon.findMany({
      where: { id: { in: input.addonIds ?? [] }, venueId: input.venueId, isActive: true },
    });
    await expireHoldsForSpace(tx, space.id);
    const window = await assertSlotBookable(tx, {
      spaceId: space.id,
      startsAt: input.startsAt,
      durationMin: pkg.durationMin,
      bufferMin: space.bufferMin,
    });
    const cBps = await commissionBps(space.venueId);
    const pricing = computePricing({
      packageAmountPaise: pkg.pricePaise,
      addonAmountsPaise: addons.map((a) => a.pricePaise),
      advanceBps: 0,
      commissionBps: cBps,
    });
    const paid = input.paidAmountPaise ?? 0;
    const created = await tx.booking.create({
      data: {
        publicId: bookingPublicId(),
        venueId: space.venueId,
        spaceId: space.id,
        packageId: pkg.id,
        status: "CONFIRMED",
        source: input.source,
        guestCount: input.guestCount,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        notes: input.notes,
        startsAt: window.startsAt,
        endsAt: window.endsAt,
        bufferEndsAt: window.bufferEndsAt,
        packageSnapshot: {
          id: pkg.id,
          name: pkg.name,
          pricePaise: pkg.pricePaise,
          durationMin: pkg.durationMin,
        },
        addonsSnapshot: addons.map((a) => ({ id: a.id, name: a.name, pricePaise: a.pricePaise })),
        pricingSnapshot: pricing,
        packageAmountPaise: pricing.packageAmountPaise,
        addonsAmountPaise: pricing.addonsAmountPaise,
        feesAmountPaise: 0,
        totalAmountPaise: pricing.totalAmountPaise,
        advanceAmountPaise: paid,
        paidAmountPaise: paid,
        remainingAmountPaise: pricing.totalAmountPaise - paid,
        paymentStatus: input.paymentStatus ?? (paid > 0 ? "COLLECTED_OFFLINE" : "UNPAID"),
        commissionBps: cBps,
        commissionAmountPaise: pricing.commissionAmountPaise,
        createdById: input.actorId,
      },
    });
    await tx.spaceOccupancy.create({
      data: {
        spaceId: space.id,
        startsAt: window.startsAt,
        endsAt: window.bufferEndsAt,
        kind: "BOOKING",
        status: "ACTIVE",
        bookingId: created.id,
      },
    });
    return created;
  });
  await writeAudit({
    actorId: input.actorId,
    action: "OFFLINE_BOOKING_CREATED",
    entityType: "Booking",
    entityId: booking.id,
  });
  await notifyBookingEvent("offline_created", booking.id);
  return booking;
}

export async function blockSpace(input: {
  actorId: string;
  spaceId: string;
  startsAt: Date;
  endsAt: Date;
  reason?: string;
}) {
  const block = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT id FROM "Space" WHERE id = ${input.spaceId} FOR UPDATE`;
    await expireHoldsForSpace(tx, input.spaceId);
    const occupied = await tx.spaceOccupancy.findMany({
      where: {
        spaceId: input.spaceId,
        status: "ACTIVE",
        startsAt: { lt: input.endsAt },
        endsAt: { gt: input.startsAt },
      },
    });
    if (occupied.length) throw new AppError(ErrorCode.SLOT_UNAVAILABLE, 409);
    const created = await tx.blockedSlot.create({
      data: {
        spaceId: input.spaceId,
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        reason: input.reason,
        createdBy: input.actorId,
      },
    });
    await tx.spaceOccupancy.create({
      data: {
        spaceId: input.spaceId,
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        kind: "BLOCK",
        status: "ACTIVE",
        blockedSlotId: created.id,
      },
    });
    return created;
  });
  await writeAudit({
    actorId: input.actorId,
    action: "SLOT_BLOCKED",
    entityType: "BlockedSlot",
    entityId: block.id,
  });
  return block;
}

export async function confirmPaidBooking(bookingId: string, paidPaise: number) {
  const booking = await prisma.$transaction(async (tx) => {
    const current = await tx.booking.findUnique({ where: { id: bookingId } });
    if (!current) throw new AppError(ErrorCode.NOT_FOUND, 404);
    if (current.status === "CONFIRMED") return current;
    if (!["HELD", "PAYMENT_PENDING"].includes(current.status)) {
      throw new AppError(ErrorCode.CONFLICT, 409);
    }
    const updated = await tx.booking.update({
      where: { id: bookingId },
      data: {
        status: "CONFIRMED",
        paymentStatus: "CAPTURED",
        paidAmountPaise: paidPaise,
        remainingAmountPaise: Math.max(0, current.totalAmountPaise - paidPaise),
      },
    });
    await tx.spaceOccupancy.updateMany({
      where: { bookingId },
      data: { kind: "BOOKING", expiresAt: null },
    });
    return updated;
  });
  await writeAudit({
    action: "BOOKING_CONFIRMED",
    entityType: "Booking",
    entityId: booking.id,
  });
  await notifyBookingEvent("confirmed", booking.id);
  return booking;
}

export async function failPayment(bookingId: string) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.booking.findUnique({ where: { id: bookingId } });
    if (!current) throw new AppError(ErrorCode.NOT_FOUND, 404);
    if (current.status === "CONFIRMED") return current;
    await tx.booking.update({
      where: { id: bookingId },
      data: { status: "PAYMENT_FAILED", paymentStatus: "FAILED" },
    });
    await tx.spaceOccupancy.updateMany({
      where: { bookingId, status: "ACTIVE" },
      data: { status: "RELEASED" },
    });
    await tx.bookingHold.updateMany({
      where: { booking: { id: bookingId } },
      data: { releasedAt: new Date() },
    });
    return current;
  });
}

export async function cancelBooking(input: {
  bookingId: string;
  actorId: string;
  reason: string;
}) {
  const booking = await prisma.$transaction(async (tx) => {
    const current = await tx.booking.findUnique({ where: { id: input.bookingId } });
    if (!current) throw new AppError(ErrorCode.NOT_FOUND, 404);
    if (["CANCELLED", "EXPIRED", "REJECTED"].includes(current.status)) return current;
    const updated = await tx.booking.update({
      where: { id: input.bookingId },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancellationReason: input.reason,
      },
    });
    await tx.spaceOccupancy.updateMany({
      where: { bookingId: input.bookingId, status: "ACTIVE" },
      data: { status: "RELEASED" },
    });
    return updated;
  });
  await writeAudit({
    actorId: input.actorId,
    action: "BOOKING_CANCELLED",
    entityType: "Booking",
    entityId: booking.id,
    metadata: { reason: input.reason } as Prisma.InputJsonValue,
  });
  await notifyBookingEvent("cancelled", booking.id);
  return booking;
}

export async function markPaymentPending(bookingId: string) {
  await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "PAYMENT_PENDING" as BookingStatus },
  });
}
