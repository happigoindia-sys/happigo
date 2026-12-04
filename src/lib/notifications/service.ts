import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email/send";
import {
  sendWhatsAppBookingConfirmation,
  sendWhatsAppPartnerBookingAlert,
} from "@/lib/whatsapp/send";
import { logError } from "@/lib/logger";
import { formatInrFromPaise } from "@/lib/utils";

const IST = "Asia/Kolkata";

function formatIstDate(d: Date) {
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: IST,
  });
}

function formatIstTime(d: Date) {
  return d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: IST,
  });
}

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

  const dateStr = formatIstDate(booking.startsAt);
  const timeSlot = `${formatIstTime(booking.startsAt)} - ${formatIstTime(booking.endsAt)}`;
  const advanceRupees = Math.round(booking.advanceAmountPaise / 100);
  const balanceRupees = Math.round(booking.remainingAmountPaise / 100);
  const totalRupees = Math.round(booking.totalAmountPaise / 100);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${booking.venue.name}, ${booking.venue.addressLine}, ${booking.venue.locality}, Vijayawada`
  )}`;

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
        subject: `Booking Confirmed · ${booking.venue.name} · #${booking.publicId}`,
        html: customerBookingHtml({
          publicId: booking.publicId,
          customerName: booking.customerName,
          venueName: booking.venue.name,
          spaceName: booking.space.name,
          locality: booking.venue.locality,
          addressLine: booking.venue.addressLine,
          dateStr,
          timeSlot,
          guestCount: booking.guestCount,
          advanceRupees,
          balanceRupees,
          totalRupees,
          mapsUrl,
          confirmed: true,
        }),
        type: "booking_confirmation",
        userId: booking.customerId,
      });

      await sendEmail({
        to: booking.venue.owner.email,
        subject: `New Happigo Booking · #${booking.publicId} · ${booking.venue.name}`,
        html: ownerBookingHtml({
          publicId: booking.publicId,
          ownerName: booking.venue.owner.name || "Partner",
          venueName: booking.venue.name,
          spaceName: booking.space.name,
          customerName: booking.customerName,
          customerPhone: booking.customerPhone,
          customerEmail: booking.customerEmail,
          dateStr,
          timeSlot,
          guestCount: booking.guestCount,
          advanceRupees,
          balanceRupees,
        }),
        type: "owner_new_booking",
        userId: booking.venue.ownerId,
      });

      // Official Fast2SMS WhatsApp Booking Ticket (Template 50012: happigo_booking_confirmed)
      if (booking.customerPhone) {
        try {
          await sendWhatsAppBookingConfirmation({
            customerPhone: booking.customerPhone,
            customerName: booking.customerName,
            venueName: booking.venue.name,
            locality: booking.venue.locality,
            dateStr,
            timeSlot,
            guestCount: booking.guestCount,
            advanceAmount: advanceRupees,
            balanceAmount: balanceRupees,
            bookingNumber: booking.publicId,
          });
        } catch (wErr) {
          logError("notification_whatsapp_customer_failed", wErr, { bookingId });
        }
      }

      // Official Fast2SMS WhatsApp Partner Alert (Template 50013: happigo_partner_booking)
      const ownerPhone = booking.venue.contactPhone || booking.venue.owner.phone;
      if (ownerPhone) {
        try {
          await sendWhatsAppPartnerBookingAlert({
            ownerPhone,
            ownerName: booking.venue.owner.name || "Partner",
            venueName: booking.venue.name,
            customerName: booking.customerName,
            customerPhone: booking.customerPhone,
            dateStr,
            timeSlot,
            guestCount: booking.guestCount,
            balanceAmount: balanceRupees,
            bookingNumber: booking.publicId,
          });
        } catch (wErr) {
          logError("notification_whatsapp_owner_failed", wErr, { bookingId });
        }
      }
    }

    if (type === "cancelled") {
      await sendEmail({
        to: booking.customerEmail,
        subject: `Booking Cancelled · #${booking.publicId}`,
        html: customerBookingHtml({
          publicId: booking.publicId,
          customerName: booking.customerName,
          venueName: booking.venue.name,
          spaceName: booking.space.name,
          locality: booking.venue.locality,
          addressLine: booking.venue.addressLine,
          dateStr,
          timeSlot,
          guestCount: booking.guestCount,
          advanceRupees,
          balanceRupees,
          totalRupees,
          mapsUrl,
          confirmed: false,
        }),
        type: "booking_cancellation",
        userId: booking.customerId,
      });
    }

    if (type === "offline_created") {
      await sendEmail({
        to: booking.customerEmail,
        subject: `Booking Confirmed at ${booking.venue.name} · #${booking.publicId}`,
        html: customerBookingHtml({
          publicId: booking.publicId,
          customerName: booking.customerName,
          venueName: booking.venue.name,
          spaceName: booking.space.name,
          locality: booking.venue.locality,
          addressLine: booking.venue.addressLine,
          dateStr,
          timeSlot,
          guestCount: booking.guestCount,
          advanceRupees,
          balanceRupees,
          totalRupees,
          mapsUrl,
          confirmed: true,
        }),
        type: "offline_booking",
        userId: booking.customerId,
      });

      if (booking.customerPhone) {
        try {
          await sendWhatsAppBookingConfirmation({
            customerPhone: booking.customerPhone,
            customerName: booking.customerName,
            venueName: booking.venue.name,
            locality: booking.venue.locality,
            dateStr,
            timeSlot,
            guestCount: booking.guestCount,
            advanceAmount: advanceRupees,
            balanceAmount: balanceRupees,
            bookingNumber: booking.publicId,
          });
        } catch (wErr) {
          logError("notification_whatsapp_offline_failed", wErr, { bookingId });
        }
      }
    }
  } catch (error) {
    logError("notification_email_failed", error, { bookingId, type });
  }
}

function wrap(inner: string) {
  return `<!doctype html><html><body style="margin:0;background:#F5F5F5;font-family:Roboto,Arial,sans-serif;color:#222222">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:28px 16px">
  <table width="600" align="center" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #E5E7EB;border-radius:16px;padding:32px;box-shadow:0 4px 16px rgba(0,0,0,0.04)">
  <tr><td>
  <p style="letter-spacing:.14em;text-transform:uppercase;font-size:11px;color:#FF6A00;margin:0 0 12px;font-weight:700">Happigo · Find It. Book It. Go.</p>
  ${inner}
  <hr style="border:none;border-top:1px solid #F3F4F6;margin:24px 0 16px" />
  <p style="font-size:11px;color:#9CA3AF;margin:0;text-align:center">Happigo Vijayawada · Support: happigo.india@gmail.com</p>
  </td></tr></table></td></tr></table></body></html>`;
}

function detailRow(label: string, value: string) {
  return `<tr>
    <td style="padding:8px 0;font-size:13px;color:#6B7280;border-bottom:1px solid #F3F4F6">${label}</td>
    <td style="padding:8px 0;font-size:13px;color:#111827;font-weight:600;text-align:right;border-bottom:1px solid #F3F4F6">${value}</td>
  </tr>`;
}

function customerBookingHtml(input: {
  publicId: string;
  customerName: string;
  venueName: string;
  spaceName: string;
  locality: string;
  addressLine: string;
  dateStr: string;
  timeSlot: string;
  guestCount: number;
  advanceRupees: number;
  balanceRupees: number;
  totalRupees: number;
  mapsUrl: string;
  confirmed: boolean;
}) {
  return wrap(`
    <h1 style="font-size:22px;margin:0 0 8px;color:#111827">${
      input.confirmed ? "Your Celebration Space is Confirmed!" : "Your Booking Was Cancelled"
    }</h1>
    <p style="margin:0 0 20px;font-size:14px;color:#4B5563">Hi ${input.customerName}, ${
      input.confirmed
        ? "here is your official Happigo digital pass. Show this email or your WhatsApp ticket at the venue entrance."
        : "your booking below has been marked as cancelled."
    }</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px">
      ${detailRow("Booking ID", `#${input.publicId}`)}
      ${detailRow("Venue", `${input.venueName} (${input.spaceName})`)}
      ${detailRow("Location", `${input.addressLine}, ${input.locality}, Vijayawada`)}
      ${detailRow("Date & Time", `${input.dateStr} · ${input.timeSlot}`)}
      ${detailRow("Guests", `${input.guestCount} Guests`)}
      ${detailRow("Total Amount", `Rs. ${input.totalRupees.toLocaleString("en-IN")}`)}
      ${detailRow("Advance Paid", `Rs. ${input.advanceRupees.toLocaleString("en-IN")}`)}
      ${detailRow("Balance at Venue", `Rs. ${input.balanceRupees.toLocaleString("en-IN")}`)}
    </table>
    ${
      input.confirmed
        ? `<div style="text-align:center;margin-top:20px">
            <a href="${input.mapsUrl}" style="display:inline-block;background:#FF6A00;color:#ffffff;text-decoration:none;font-size:13px;font-weight:700;padding:11px 22px;border-radius:10px">Open Venue in Google Maps</a>
          </div>`
        : ""
    }
  `);
}

function ownerBookingHtml(input: {
  publicId: string;
  ownerName: string;
  venueName: string;
  spaceName: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  dateStr: string;
  timeSlot: string;
  guestCount: number;
  advanceRupees: number;
  balanceRupees: number;
}) {
  return wrap(`
    <h1 style="font-size:22px;margin:0 0 8px;color:#111827">New Confirmed Booking on Happigo</h1>
    <p style="margin:0 0 20px;font-size:14px;color:#4B5563">Hi ${input.ownerName}, a guest has locked a slot at <strong>${input.venueName}</strong>.</p>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${detailRow("Booking ID", `#${input.publicId}`)}
      ${detailRow("Space", input.spaceName)}
      ${detailRow("Guest Name", input.customerName)}
      ${detailRow("Guest Mobile", input.customerPhone)}
      ${detailRow("Guest Email", input.customerEmail)}
      ${detailRow("Date & Time", `${input.dateStr} · ${input.timeSlot}`)}
      ${detailRow("Guests", `${input.guestCount} Guests`)}
      ${detailRow("Advance Paid Online", `Rs. ${input.advanceRupees.toLocaleString("en-IN")}`)}
      ${detailRow("Balance to Collect at Venue", `Rs. ${input.balanceRupees.toLocaleString("en-IN")}`)}
    </table>
  `);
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
