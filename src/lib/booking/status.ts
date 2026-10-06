import { BookingStatus } from "@prisma/client";

export const occupyingStatuses: BookingStatus[] = [
  "HELD",
  "PAYMENT_PENDING",
  "CONFIRMED",
  "COMPLETED",
];

export function canTransition(from: BookingStatus, to: BookingStatus) {
  const map: Record<BookingStatus, BookingStatus[]> = {
    HELD: ["PAYMENT_PENDING", "EXPIRED", "CANCELLED"],
    PAYMENT_PENDING: ["CONFIRMED", "PAYMENT_FAILED", "EXPIRED", "CANCELLED"],
    PAYMENT_FAILED: ["HELD", "EXPIRED", "CANCELLED"],
    CONFIRMED: ["COMPLETED", "CANCELLED", "REJECTED"],
    COMPLETED: [],
    CANCELLED: [],
    REJECTED: [],
    EXPIRED: [],
  };
  return map[from].includes(to);
}
