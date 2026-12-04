import { logError, logInfo } from "@/lib/logger";

export function normalizeIndianMobile(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  if (digits.length > 10) return digits.slice(-10);
  return null;
}

function sanitizeVar(val: string | number): string {
  return String(val)
    .replace(/\|/g, "-")
    .replace(/[\r\n]+/g, " ")
    .trim();
}

export interface Fast2SmsWhatsAppResult {
  ok: boolean;
  provider: "fast2sms_whatsapp";
  requestId?: string;
  message?: string;
  error?: string;
  raw?: unknown;
}

/**
 * Send an approved WhatsApp Template via Fast2SMS Official WhatsApp API.
 * Endpoint: GET https://www.fast2sms.com/dev/whatsapp
 */
export async function sendFast2SmsWhatsAppTemplate(input: {
  to: string;
  messageId: string;
  variables: Array<string | number>;
  phoneNumberId?: string;
}): Promise<Fast2SmsWhatsAppResult> {
  const apiKey = process.env.FAST2SMS_API_KEY;
  const phoneNumberId = input.phoneNumberId || process.env.FAST2SMS_WA_PHONE_NUMBER_ID;

  if (!apiKey || !phoneNumberId) {
    logInfo("fast2sms_whatsapp_unconfigured", { messageId: input.messageId });
    return {
      ok: false,
      provider: "fast2sms_whatsapp",
      error: "FAST2SMS_API_KEY or FAST2SMS_WA_PHONE_NUMBER_ID is not configured.",
    };
  }

  const tenDigit = normalizeIndianMobile(input.to);
  if (!tenDigit) {
    return {
      ok: false,
      provider: "fast2sms_whatsapp",
      error: `Invalid Indian mobile number: ${input.to}`,
    };
  }

  const variablesValues = input.variables.map(sanitizeVar).join("|");
  const params = new URLSearchParams({
    message_id: String(input.messageId),
    phone_number_id: String(phoneNumberId),
    numbers: tenDigit,
    variables_values: variablesValues,
  });

  const url = `https://www.fast2sms.com/dev/whatsapp?${params.toString()}`;

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        authorization: apiKey,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    const succeeded = res.ok && (data.status === true || data.return === true);

    if (!succeeded) {
      const errMsg =
        (typeof data.message === "string" && data.message) ||
        (Array.isArray(data.message) && data.message.join(", ")) ||
        data.error?.message ||
        `Fast2SMS WhatsApp returned HTTP ${res.status}`;
      logError("fast2sms_whatsapp_failed", new Error(errMsg), {
        messageId: input.messageId,
        status: res.status,
      });
      return {
        ok: false,
        provider: "fast2sms_whatsapp",
        error: errMsg,
        raw: data,
      };
    }

    logInfo("fast2sms_whatsapp_sent", {
      messageId: input.messageId,
      requestId: data.request_id,
    });
    return {
      ok: true,
      provider: "fast2sms_whatsapp",
      requestId: data.request_id,
      message: typeof data.message === "string" ? data.message : "WhatsApp message sent",
      raw: data,
    };
  } catch (err: any) {
    logError("fast2sms_whatsapp_network_error", err, { messageId: input.messageId });
    return {
      ok: false,
      provider: "fast2sms_whatsapp",
      error: err?.message || "Network error contacting Fast2SMS WhatsApp API.",
    };
  }
}

/**
 * Send Customer Booking Confirmed ticket via Fast2SMS WhatsApp Template (Message ID 50012: happigo_booking_confirmed).
 * Template body variables:
 * {{1}} Customer Name
 * {{2}} Venue Name
 * {{3}} Locality
 * {{4}} Date & Slot
 * {{5}} Guest Count
 * {{6}} Advance Paid (Rs.)
 * {{7}} Balance at Venue (Rs.)
 * {{8}} Booking ID
 */
export async function sendWhatsAppBookingConfirmation(booking: {
  customerPhone: string;
  customerName: string;
  venueName: string;
  locality: string;
  dateStr: string;
  timeSlot: string;
  guestCount: number;
  advanceAmount: number;
  balanceAmount: number;
  bookingNumber: string;
}) {
  const messageId = process.env.FAST2SMS_WA_BOOKING_TEMPLATE_ID || "50012";
  const dateAndSlot = `${booking.dateStr}, ${booking.timeSlot}`;
  return sendFast2SmsWhatsAppTemplate({
    to: booking.customerPhone,
    messageId,
    variables: [
      booking.customerName,
      booking.venueName,
      booking.locality,
      dateAndSlot,
      String(booking.guestCount),
      Math.round(booking.advanceAmount).toLocaleString("en-IN"),
      Math.round(booking.balanceAmount).toLocaleString("en-IN"),
      booking.bookingNumber,
    ],
  });
}

/**
 * Send Venue Partner New Booking Alert via Fast2SMS WhatsApp Template (Message ID 50013: happigo_partner_booking).
 * Template body variables:
 * {{1}} Partner / Owner Name
 * {{2}} Venue Name
 * {{3}} Guest Name
 * {{4}} Guest Phone
 * {{5}} Date & Slot
 * {{6}} Guest Count
 * {{7}} Balance to Collect (Rs.)
 * {{8}} Booking ID
 */
export async function sendWhatsAppPartnerBookingAlert(alert: {
  ownerPhone: string;
  ownerName: string;
  venueName: string;
  customerName: string;
  customerPhone: string;
  dateStr: string;
  timeSlot: string;
  guestCount: number;
  balanceAmount: number;
  bookingNumber: string;
}) {
  const messageId = process.env.FAST2SMS_WA_PARTNER_TEMPLATE_ID || "50013";
  const dateAndSlot = `${alert.dateStr}, ${alert.timeSlot}`;
  return sendFast2SmsWhatsAppTemplate({
    to: alert.ownerPhone,
    messageId,
    variables: [
      alert.ownerName || "Partner",
      alert.venueName,
      alert.customerName,
      alert.customerPhone,
      dateAndSlot,
      String(alert.guestCount),
      Math.round(alert.balanceAmount).toLocaleString("en-IN"),
      alert.bookingNumber,
    ],
  });
}

/**
 * Build a 1-click wa.me deep link pre-filled with the customer's formatted booking ticket.
 * Useful as an instant zero-cost backup button in Admin & Partner dashboards.
 */
export function buildWhatsAppTicketLink(booking: {
  phone: string;
  customerName: string;
  venueName: string;
  locality: string;
  dateAndSlot: string;
  guestCount: number;
  advanceRupees: number;
  balanceRupees: number;
  bookingNumber: string;
}): string {
  const tenDigit = normalizeIndianMobile(booking.phone);
  const target = tenDigit ? `91${tenDigit}` : booking.phone.replace(/\D/g, "");
  const text = [
    `Booking Confirmed! Hi ${booking.customerName}, your celebration at ${booking.venueName} (${booking.locality}, Vijayawada) is confirmed.`,
    ``,
    `Date & Slot: ${booking.dateAndSlot}`,
    `Guests: ${booking.guestCount}`,
    `Advance Paid: Rs. ${Math.round(booking.advanceRupees).toLocaleString("en-IN")}`,
    `Balance at Venue: Rs. ${Math.round(booking.balanceRupees).toLocaleString("en-IN")}`,
    `Booking ID: ${booking.bookingNumber}`,
    ``,
    `Please show this message at the venue entrance. Thank you for booking with Happigo!`,
  ].join("\n");
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}
