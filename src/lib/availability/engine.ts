import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { AppError, ErrorCode } from "@/lib/errors";
import { combineDateAndMinutes, dateKey } from "@/lib/datetime";
import {
  generateCandidateStarts,
  isFree,
  occupancyWindow,
  type OccupancyWindow,
} from "@/lib/availability/slots";

export async function expireHoldsForSpace(tx: Prisma.TransactionClient, spaceId: string) {
  const now = new Date();
  const expiredHolds = await tx.bookingHold.findMany({
    where: { spaceId, releasedAt: null, expiresAt: { lte: now } },
  });
  if (expiredHolds.length === 0) return;
  const holdIds = expiredHolds.map((h) => h.id);
  await tx.spaceOccupancy.updateMany({
    where: { holdId: { in: holdIds }, status: "ACTIVE" },
    data: { status: "RELEASED" },
  });
  await tx.bookingHold.updateMany({
    where: { id: { in: holdIds } },
    data: { releasedAt: now },
  });
  await tx.booking.updateMany({
    where: { holdId: { in: holdIds }, status: { in: ["HELD", "PAYMENT_PENDING"] } },
    data: { status: "EXPIRED", paymentStatus: "FAILED" },
  });
}

export async function listActiveOccupancy(
  tx: Prisma.TransactionClient,
  spaceId: string,
  from: Date,
  to: Date,
): Promise<OccupancyWindow[]> {
  await expireHoldsForSpace(tx, spaceId);
  const rows = await tx.spaceOccupancy.findMany({
    where: {
      spaceId,
      status: "ACTIVE",
      startsAt: { lt: to },
      endsAt: { gt: from },
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
  });
  return rows.map((r) => ({ startsAt: r.startsAt, endsAt: r.endsAt }));
}

export async function getSpaceAvailability(spaceId: string, day: Date, durationMin?: number) {
  const space = await prisma.space.findUnique({
    where: { id: spaceId },
    include: {
      operatingHours: true,
      availabilityRules: true,
      venue: true,
    },
  });
  if (!space) throw new AppError(ErrorCode.SPACE_NOT_FOUND, 404);

  const weekday = day.getDay();
  const hours = space.operatingHours.find((h) => h.weekday === weekday);
  const rule = space.availabilityRules.find((r) => dateKey(r.date) === dateKey(day));
  const isClosed = rule?.isClosed ?? hours?.isClosed ?? true;
  const openMinute = rule?.openMinute ?? hours?.openMinute ?? 0;
  const closeMinute = rule?.closeMinute ?? hours?.closeMinute ?? 0;
  const duration = durationMin ?? space.minDurationMin;

  const dayStart = combineDateAndMinutes(day, 0);
  const dayEnd = combineDateAndMinutes(day, 24 * 60);

  return prisma.$transaction(async (tx) => {
    const occupied = await listActiveOccupancy(tx, spaceId, dayStart, dayEnd);
    const starts = generateCandidateStarts({
      date: day,
      openMinute,
      closeMinute,
      durationMin: duration,
      intervalMin: space.slotIntervalMin,
      bufferMin: space.bufferMin,
      isClosed,
    });
    return starts.map((minute) => {
      const start = combineDateAndMinutes(day, minute);
      const window = occupancyWindow(start, duration, space.bufferMin);
      return {
        startMinute: minute,
        startsAt: start.toISOString(),
        endsAt: window.endsAt.toISOString(),
        available: isFree({ startsAt: window.startsAt, endsAt: window.bufferEndsAt }, occupied),
      };
    });
  });
}

export async function assertSlotBookable(
  tx: Prisma.TransactionClient,
  input: {
    spaceId: string;
    startsAt: Date;
    durationMin: number;
    bufferMin: number;
  },
) {
  const window = occupancyWindow(input.startsAt, input.durationMin, input.bufferMin);
  const occupied = await listActiveOccupancy(
    tx,
    input.spaceId,
    window.startsAt,
    window.bufferEndsAt,
  );
  if (!isFree({ startsAt: window.startsAt, endsAt: window.bufferEndsAt }, occupied)) {
    throw new AppError(ErrorCode.SLOT_UNAVAILABLE, 409);
  }
  return window;
}
