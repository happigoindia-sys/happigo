import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email/send";
import { sendWhatsAppBookingConfirmation, sendWhatsAppMessage } from "@/lib/whatsapp/send";
import { logError } from "@/lib/logger";
import { formatInrFromPaise } from "@/lib/utils";

export async function notifyBookingEvent(
  type: "confirmed" | "cancelled" | "offline_created" | "payment" | "reminder",
  bookingId: string,
) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { venue: { include: { owner: true } }, space: true },
  });
  if (!booking) return;

  const titleMap = {
    confirmed: "Booking confirmed",
    cancelled: "Booking cancelled",
    offline_created: "Offline booking recorded",
    payment: "Payment received",
    reminder: "Upcoming booking reminder",
  };

  const body = `${booking.venue.name} · ${booking.space.name} · ${booking.publicId} · ${formatInrFromPaise(booking.totalAmountPaise)}`;

  const recipients = [
    booking.customerId,
    booking.venue.ownerId,
  ].filter(Boolean) as string[];

  for (const userId of recipients) {
    await prisma.notification.create({
      data: {
        userId,
        channel: "IN_APP",
        type,
        title: titleMap[type],
        body,
        payload: { bookingId, publicId: booking.publicId },
        status: "SENT",
        sentAt: new Date(),
      },
    });
  }

  try {
    if (type === "confirmed") {
      await sendEmail({
        to: booking.customerEmail,
        subject: `Booking confirmed · ${booking.publicId}`,
        html: customerBookingHtml(booking.publicId, booking.venue.name, booking.space.name, true),
        type: "booking_confirmation",
        userId: booking.customerId,
      });
      await sendEmail({
        to: booking.venue.owner.email,
        subject: `New booking · ${booking.publicId}`,
        html: ownerBookingHtml(booking.publicId, booking.customerName, booking.space.name),
        type: "owner_new_booking",
        userId: booking.venue.ownerId,
      });

      // Send WhatsApp confirmation to customer
      if (booking.customerPhone) {
        try {
          await sendWhatsAppBookingConfirmation({
            customerPhone: booking.customerPhone,
            customerName: booking.customerName,
            venueName: booking.venue.name,
            locality: booking.venue.locality,
            dateStr: booking.startsAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
            timeSlot: `${booking.startsAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} - ${booking.endsAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`,
            guestCount: booking.guestCount,
            advanceAmount: booking.advanceAmountPaise / 100,
            balanceAmount: booking.remainingAmountPaise / 100,
            bookingNumber: booking.publicId,
          });
        } catch (wErr) {
          logError("notification_whatsapp_customer_failed", wErr, { bookingId });
        }
      }

      // Send WhatsApp alert to venue partner
      const ownerPhone = booking.venue.contactPhone || booking.venue.owner.phone;
      if (ownerPhone) {
        try {
          await sendWhatsAppMessage({
            to: ownerPhone,
            text: `⚡ *New Happigo Booking Alert!*\n\nHi ${booking.venue.owner.name || "Partner"}, you have a new booking at *${booking.venue.name}*:\n\n👤 *Guest*: ${booking.customerName} (${booking.customerPhone})\n📅 *Slot*: ${booking.startsAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} (${booking.startsAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} - ${booking.endsAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })})\n👥 *Guests*: ${booking.guestCount}\n💵 *Balance to Collect*: ₹${(booking.remainingAmountPaise / 100).toLocaleString("en-IN")}\n🔖 *Booking*: #${booking.publicId}\n\n_Happigo · Find It. Book It. Go._`,
          });
        } catch (wErr) {
          logError("notification_whatsapp_owner_failed", wErr, { bookingId });
        }
      }
    }
    if (type === "cancelled") {
      await sendEmail({
        to: booking.customerEmail,
        subject: `Booking cancelled · ${booking.publicId}`,
        html: customerBookingHtml(booking.publicId, booking.venue.name, booking.space.name, false),
        type: "booking_cancellation",
        userId: booking.customerId,
      });
    }
    if (type === "offline_created") {
      await sendEmail({
        to: booking.customerEmail,
        subject: `Your booking at ${booking.venue.name}`,
        html: customerBookingHtml(booking.publicId, booking.venue.name, booking.space.name, true),
        type: "offline_booking",
        userId: booking.customerId,
      });
    }
  } catch (error) {
    logError("notification_email_failed", error, { bookingId, type });
  }
}

function wrap(inner: string) {
  return `<!doctype html><html><body style="margin:0;background:#f6f3ee;font-family:Manrope,Arial,sans-serif;color:#1c1917">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:32px 16px">
  <table width="600" align="center" cellpadding="0" cellspacing="0" style="background:#fff;border:1px solid #e7e0d6;border-radius:16px;padding:32px">
  <tr><td>
  <p style="letter-spacing:.18em;text-transform:uppercase;font-size:11px;color:#FF6A00;margin:0 0 12px;font-weight:bold">Happigo · Find It. Book It. Go.</p>
  ${inner}
  </td></tr></table></td></tr></table></body></html>`;
}

function customerBookingHtml(id: string, venue: string, space: string, confirmed: boolean) {
  return wrap(`<h1 style="font-size:24px;margin:0 0 12px">${confirmed ? "Your celebration is booked." : "Your booking was cancelled."}</h1>
  <p style="margin:0 0 8px">Booking ID: <strong>${id}</strong></p>
  <p style="margin:0">${venue} · ${space}</p>`);
}

function ownerBookingHtml(id: string, customer: string, space: string) {
  return wrap(`<h1 style="font-size:24px;margin:0 0 12px">New booking on your calendar</h1>
  <p style="margin:0">${customer} booked ${space}. Booking ID ${id}.</p>`);
}

export async function notifyUser(input: {
  userId?: string | null;
  email?: string;
  type: string;
  title: string;
  body: string;
  html?: string;
}) {
  if (input.userId) {
    await prisma.notification.create({
      data: {
        userId: input.userId,
        channel: "IN_APP",
        type: input.type,
        title: input.title,
        body: input.body,
        status: "SENT",
        sentAt: new Date(),
      },
    });
  }
  if (input.email && input.html) {
    await sendEmail({
      to: input.email,
      subject: input.title,
      html: input.html,
      type: input.type,
      userId: input.userId,
    });
  }
}
