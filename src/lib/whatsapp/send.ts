interface SendWhatsAppOptions {
  to: string; // E.164 format, e.g. "919848012345"
  templateName?: string;
  templateLanguage?: string;
  components?: any[];
  text?: string;
}

export async function sendWhatsAppMessage(options: SendWhatsAppOptions) {
  const token = process.env.WHATSAPP_API_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneId) {
    console.warn("[WhatsApp] Credentials not configured in .env");
    return { ok: false, error: "Missing WhatsApp credentials" };
  }

  // Format phone number: remove non-digits, ensure country code 91
  let cleanPhone = options.to.replace(/\D/g, "");
  if (cleanPhone.length === 10) {
    cleanPhone = `91${cleanPhone}`;
  }

  const url = `https://graph.facebook.com/v21.0/${phoneId}/messages`;

  // Payload: If template is specified, send template. Otherwise send text.
  let body: any;
  if (options.templateName) {
    body = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: cleanPhone,
      type: "template",
      template: {
        name: options.templateName,
        language: { code: options.templateLanguage || "en_US" },
        components: options.components || [],
      },
    };
  } else {
    body = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: cleanPhone,
      type: "text",
      text: {
        preview_url: false,
        body: options.text || "",
      },
    };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("[WhatsApp] Error sending message:", data);
      return { ok: false, error: data.error?.message || "Failed to send message", raw: data };
    }

    console.log("[WhatsApp] Message sent successfully:", data);
    return { ok: true, data };
  } catch (err: any) {
    console.error("[WhatsApp] Network error:", err);
    return { ok: false, error: err.message };
  }
}

/**
 * Send an OTP code to a customer or partner via WhatsApp
 */
export async function sendWhatsAppOtp(phone: string, otpCode: string) {
  const message = `🎉 *Happigo Verification Code*\n\nYour 6-digit login code is: *${otpCode}*\n\nValid for 10 minutes. Do not share this OTP with anyone.\n\n_Happigo · Find It. Book It. Go._`;
  return sendWhatsAppMessage({ to: phone, text: message });
}

/**
 * Send a booking confirmation ticket to a customer via WhatsApp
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
  const message = `🎉 *Happigo Booking Confirmed!*\n\nHi ${booking.customerName}, your celebration space is locked!\n\n🏛️ *Venue*: ${booking.venueName}\n📍 *Location*: ${booking.locality}, Vijayawada\n📅 *Date & Slot*: ${booking.dateStr} (${booking.timeSlot})\n👥 *Guests*: ${booking.guestCount} Guests\n\n💳 *Advance Paid*: ₹${booking.advanceAmount.toLocaleString("en-IN")}\n💵 *Balance to Pay at Venue*: ₹${booking.balanceAmount.toLocaleString("en-IN")}\n🔖 *Booking ID*: #${booking.bookingNumber}\n\nShow this digital pass at the venue entrance. Have an extraordinary celebration!\n\n_Happigo · Find It. Book It. Go._`;
  return sendWhatsAppMessage({ to: booking.customerPhone, text: message });
}
