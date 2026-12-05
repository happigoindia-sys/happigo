export const ErrorCode = {
  VENUE_NOT_FOUND: "VENUE_NOT_FOUND",
  SPACE_NOT_FOUND: "SPACE_NOT_FOUND",
  SLOT_UNAVAILABLE: "SLOT_UNAVAILABLE",
  BOOKING_HOLD_EXPIRED: "BOOKING_HOLD_EXPIRED",
  PAYMENT_FAILED: "PAYMENT_FAILED",
  PAYMENT_VERIFICATION_FAILED: "PAYMENT_VERIFICATION_FAILED",
  PAYMENT_NOT_CONFIGURED: "PAYMENT_NOT_CONFIGURED",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  VENUE_NOT_APPROVED: "VENUE_NOT_APPROVED",
  INVALID_REQUEST: "INVALID_REQUEST",
  RATE_LIMITED: "RATE_LIMITED",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  EMAIL_NOT_CONFIGURED: "EMAIL_NOT_CONFIGURED",
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

const customerMessages: Record<ErrorCode, string> = {
  VENUE_NOT_FOUND: "We could not find that venue.",
  SPACE_NOT_FOUND: "That space is no longer available.",
  SLOT_UNAVAILABLE: "That time is no longer available. Please pick another slot.",
  BOOKING_HOLD_EXPIRED: "Your booking hold expired. Please select the slot again.",
  PAYMENT_FAILED: "Payment could not be completed. No booking was confirmed.",
  PAYMENT_VERIFICATION_FAILED: "We could not verify this payment. The booking is not confirmed.",
  PAYMENT_NOT_CONFIGURED: "Online payments are not configured yet. Please try later or book with the venue.",
  UNAUTHORIZED: "Please sign in to continue.",
  FORBIDDEN: "You do not have permission to do that.",
  VENUE_NOT_APPROVED: "This venue is not yet available for public booking.",
  INVALID_REQUEST: "Please check the details and try again.",
  RATE_LIMITED: "Too many attempts. Please wait a moment and try again.",
  NOT_FOUND: "We could not find what you were looking for.",
  CONFLICT: "That action conflicts with an existing record.",
  EMAIL_NOT_CONFIGURED: "Email delivery is not configured on this environment.",
};

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: ErrorCode, status = 400, details?: unknown) {
    super(typeof details === "string" && details.trim().length > 0 ? details : customerMessages[code]);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function toPublicError(error: unknown) {
  if (error instanceof AppError) {
    return { error: { code: error.code, message: error.message }, status: error.status };
  }
  return {
    error: { code: "INVALID_REQUEST", message: customerMessages.INVALID_REQUEST },
    status: 500,
  };
}
