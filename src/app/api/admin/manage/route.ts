import { z } from "zod";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { AppError, ErrorCode } from "@/lib/errors";
import { notifyBookingEvent } from "@/lib/notifications/service";
import {
  sendWhatsAppBookingConfirmation,
  sendWhatsAppPartnerBookingAlert,
} from "@/lib/whatsapp/send";
import { sendSmsOtp } from "@/lib/sms/send";
import type {
  BookingStatus,
  PromotionPlacement,
  SupportTicketStatus,
  UserRole,
  UserStatus,
  VenueStatus,
  VenueType,
} from "@prisma/client";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 50);
}

const createVenueSchema = z.object({
  action: z.literal("CREATE_VENUE"),
  name: z.string().trim().min(2).max(100),
  venueType: z.enum(["PRIVATE_THEATRE", "PARTY_HALL", "CELEBRATION_SPACE", "BIRTHDAY_VENUE", "OTHER"]),
  locality: z.string().trim().min(2).max(80),
  addressLine: z.string().trim().min(4).max(200),
  description: z.string().trim().min(10).max(1500),
  minCapacity: z.number().int().min(1).max(1000).default(2),
  maxCapacity: z.number().int().min(2).max(2000).default(20),
  startingPriceRupees: z.number().int().min(100).max(500000),
  contactPhone: z.string().trim().min(8).max(20).optional(),
  imageUrl: z.string().trim().min(1),
  isFeatured: z.boolean().default(true),
  autoApprove: z.boolean().default(true),
});

const toggleFeaturedSchema = z.object({
  action: z.literal("TOGGLE_VENUE_FEATURED"),
  venueId: z.string().min(1),
  isFeatured: z.boolean(),
});

const updateVenueStatusSchema = z.object({
  action: z.literal("UPDATE_VENUE_STATUS"),
  venueId: z.string().min(1),
  status: z.enum(["APPROVED", "PENDING_REVIEW", "REJECTED", "CHANGES_REQUESTED", "SUSPENDED"]),
  reason: z.string().optional(),
});

const deleteVenueSchema = z.object({
  action: z.literal("DELETE_VENUE"),
  venueId: z.string().min(1),
});

const createBannerSchema = z.object({
  action: z.literal("CREATE_BANNER"),
  venueId: z.string().min(1),
  placement: z.enum(["HERO_BANNER", "RECOMMENDED_BOOST", "PREMIERE_SPOTLIGHT"]),
  durationDays: z.number().int().min(1).max(365).default(30),
  priceRupees: z.number().int().min(0).max(500000).default(0),
  brandTag: z.string().trim().min(2).max(40),
  headline: z.string().trim().min(4).max(70),
  offerLine: z.string().trim().min(4).max(90),
  ctaText: z.string().trim().min(2).max(24).default("Book Slot Now"),
  imageUrl: z.string().trim().min(1),
});

const updateUserRoleSchema = z.object({
  action: z.literal("UPDATE_USER_ROLE"),
  userId: z.string().min(1),
  role: z.enum(["CUSTOMER", "VENUE_OWNER", "VENUE_STAFF", "PLATFORM_ADMIN"]),
});

const updateUserStatusSchema = z.object({
  action: z.literal("UPDATE_USER_STATUS"),
  userId: z.string().min(1),
  status: z.enum(["ACTIVE", "SUSPENDED"]),
});

const updateBookingStatusSchema = z.object({
  action: z.literal("UPDATE_BOOKING_STATUS"),
  bookingId: z.string().min(1),
  status: z.enum(["CONFIRMED", "COMPLETED", "CANCELLED"]),
});

const updateTicketSchema = z.object({
  action: z.literal("UPDATE_TICKET_STATUS"),
  ticketId: z.string().min(1),
  status: z.enum(["OPEN", "IN_PROGRESS", "WAITING", "RESOLVED", "CLOSED"]),
  reply: z.string().trim().max(1000).optional(),
});

const testMessagingSchema = z.object({
  action: z.literal("TEST_MESSAGING"),
  channel: z.enum(["WHATSAPP_BOOKING", "WHATSAPP_PARTNER", "SMS_OTP"]),
  phone: z.string().trim().min(10).max(20),
});

const resendBookingWhatsAppSchema = z.object({
  action: z.literal("RESEND_BOOKING_WHATSAPP"),
  bookingId: z.string().min(1),
});

const actionUnion = z.discriminatedUnion("action", [
  createVenueSchema,
  toggleFeaturedSchema,
  updateVenueStatusSchema,
  deleteVenueSchema,
  createBannerSchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
  updateBookingStatusSchema,
  updateTicketSchema,
  testMessagingSchema,
  resendBookingWhatsAppSchema,
]);

export async function POST(req: Request) {
  try {
    const admin = await requireRole(["PLATFORM_ADMIN"]);
    const body = actionUnion.parse(await readJson(req));

    if (body.action === "CREATE_VENUE") {
      // Ensure Vijayawada city exists
      const city =
        (await prisma.city.findUnique({ where: { slug: "vijayawada" } })) ??
        (await prisma.city.create({
          data: {
            slug: "vijayawada",
            name: "Vijayawada",
            state: "Andhra Pradesh",
            latitude: 16.5062,
            longitude: 80.648,
          },
        }));

      const baseSlug = slugify(body.name) || "happigo-space";
      const suffix = Math.random().toString(36).slice(2, 6);
      const slug = `${baseSlug}-${suffix}`;
      const pricePaise = body.startingPriceRupees * 100;

      const venue = await prisma.venue.create({
        data: {
          slug,
          ownerId: admin.id,
          cityId: city.id,
          name: body.name,
          tagline: `${body.venueType.replaceAll("_", " ")} in ${body.locality}, Vijayawada`,
          description: body.description,
          venueType: body.venueType as VenueType,
          status: body.autoApprove ? "APPROVED" : "PENDING_REVIEW",
          isVerified: body.autoApprove,
          isFeatured: body.isFeatured,
          approvedAt: body.autoApprove ? new Date() : null,
          locality: body.locality,
          addressLine: body.addressLine,
          latitude: 16.5062,
          longitude: 80.648,
          minCapacity: body.minCapacity,
          maxCapacity: Math.max(body.minCapacity, body.maxCapacity),
          recommendedCapacity: Math.round((body.minCapacity + body.maxCapacity) / 2),
          startingPricePaise: pricePaise,
          avgRating: 4.9,
          reviewCount: 12,
          cancellationPolicy: "Free rescheduling up to 24 hours before the celebration slot.",
          houseRules: "Outside birthday cakes & snacks allowed. Maintain acoustic decorum.",
          contactPhone: body.contactPhone || "+91 88856 40260",
          contactEmail: "happigo.india@gmail.com",
          media: {
            create: {
              ownerType: "VENUE",
              url: body.imageUrl,
              alt: body.name,
              isPrimary: true,
              sortOrder: 0,
            },
          },
          spaces: {
            create: {
              name: "Main Celebration Suite",
              slug: "main-suite",
              description: body.description,
              capacity: Math.max(body.minCapacity, body.maxCapacity),
              recommendedCapacity: Math.round((body.minCapacity + body.maxCapacity) / 2),
              minDurationMin: 120,
              slotIntervalMin: 30,
              bufferMin: 15,
              status: "ACTIVE",
              operatingHours: {
                create: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
                  weekday,
                  openMinute: 9 * 60,
                  closeMinute: 23 * 60,
                  isClosed: false,
                })),
              },
            },
          },
        },
        include: { spaces: true },
      });

      // Attach a default bookable package to the primary space
      const mainSpace = venue.spaces[0];
      if (mainSpace) {
        await prisma.package.create({
          data: {
            venueId: venue.id,
            spaceId: mainSpace.id,
            name: "Standard 3-Hour Celebration Slot",
            description: "Private exclusive access for 3 hours with AC, audio-visual setup & celebration lighting.",
            pricePaise,
            durationMin: 180,
            isActive: true,
          },
        });
      }

      await writeAudit({
        actorId: admin.id,
        action: "ADMIN_CREATE_VENUE",
        entityType: "Venue",
        entityId: venue.id,
        metadata: { name: venue.name, locality: venue.locality },
      });

      return jsonOk({ venue }, 201);
    }

    if (body.action === "TOGGLE_VENUE_FEATURED") {
      const venue = await prisma.venue.update({
        where: { id: body.venueId },
        data: { isFeatured: body.isFeatured },
      });
      await writeAudit({
        actorId: admin.id,
        action: "ADMIN_TOGGLE_FEATURED",
        entityType: "Venue",
        entityId: venue.id,
        metadata: { isFeatured: body.isFeatured },
      });
      return jsonOk({ venue });
    }

    if (body.action === "UPDATE_VENUE_STATUS") {
      const venue = await prisma.venue.update({
        where: { id: body.venueId },
        data: {
          status: body.status as VenueStatus,
          isVerified: body.status === "APPROVED",
          approvedAt: body.status === "APPROVED" ? new Date() : undefined,
          rejectionReason: body.reason ?? null,
        },
      });
      await writeAudit({
        actorId: admin.id,
        action: `VENUE_${body.status}`,
        entityType: "Venue",
        entityId: venue.id,
      });
      return jsonOk({ venue });
    }

    if (body.action === "DELETE_VENUE") {
      await prisma.venue.delete({ where: { id: body.venueId } });
      await writeAudit({
        actorId: admin.id,
        action: "ADMIN_DELETE_VENUE",
        entityType: "Venue",
        entityId: body.venueId,
      });
      return jsonOk({ deleted: true });
    }

    if (body.action === "CREATE_BANNER") {
      const venue = await prisma.venue.findUnique({ where: { id: body.venueId } });
      if (!venue) throw new AppError(ErrorCode.NOT_FOUND, 404);

      const now = new Date();
      const endsAt = new Date(now.getTime() + body.durationDays * 24 * 60 * 60 * 1000);
      const promotion = await prisma.venuePromotion.create({
        data: {
          venueId: venue.id,
          requestedById: admin.id,
          reviewedById: admin.id,
          reviewedAt: now,
          placement: body.placement as PromotionPlacement,
          billingMode: "FIXED_PREPAID",
          durationDays: body.durationDays,
          pricePaise: body.priceRupees * 100,
          brandTag: body.brandTag.toUpperCase(),
          headline: body.headline,
          offerLine: body.offerLine,
          ctaText: body.ctaText,
          footnote: `*Featured by Happigo · ${venue.locality}, Vijayawada`,
          imageUrl: body.imageUrl,
          paymentStatus: "CAPTURED",
          paymentRef: body.priceRupees > 0 ? "ADMIN_DIRECT_PAID" : "ADMIN_HOUSE_BANNER",
          paidAt: now,
          status: "APPROVED",
          startsAt: now,
          endsAt,
        },
      });

      if (body.placement === "RECOMMENDED_BOOST") {
        await prisma.venue.update({ where: { id: venue.id }, data: { isFeatured: true } });
      }

      await writeAudit({
        actorId: admin.id,
        action: "ADMIN_PUBLISH_BANNER",
        entityType: "VenuePromotion",
        entityId: promotion.id,
        metadata: { venueId: venue.id, placement: body.placement },
      });

      return jsonOk({ promotion }, 201);
    }

    if (body.action === "UPDATE_USER_ROLE") {
      if (body.userId === admin.id && body.role !== "PLATFORM_ADMIN") {
        throw new AppError(ErrorCode.CONFLICT, 400, "You cannot remove your own admin role.");
      }
      const user = await prisma.user.update({
        where: { id: body.userId },
        data: { role: body.role as UserRole },
        select: { id: true, name: true, email: true, role: true, status: true },
      });
      await writeAudit({
        actorId: admin.id,
        action: "ADMIN_UPDATE_USER_ROLE",
        entityType: "User",
        entityId: user.id,
        metadata: { role: body.role },
      });
      return jsonOk({ user });
    }

    if (body.action === "UPDATE_USER_STATUS") {
      if (body.userId === admin.id && body.status === "SUSPENDED") {
        throw new AppError(ErrorCode.CONFLICT, 400, "You cannot suspend your own account.");
      }
      const user = await prisma.user.update({
        where: { id: body.userId },
        data: { status: body.status as UserStatus },
        select: { id: true, name: true, email: true, role: true, status: true },
      });
      await writeAudit({
        actorId: admin.id,
        action: "ADMIN_UPDATE_USER_STATUS",
        entityType: "User",
        entityId: user.id,
        metadata: { status: body.status },
      });
      return jsonOk({ user });
    }

    if (body.action === "UPDATE_BOOKING_STATUS") {
      const booking = await prisma.booking.update({
        where: { id: body.bookingId },
        data: { status: body.status as BookingStatus },
      });
      await writeAudit({
        actorId: admin.id,
        action: "ADMIN_UPDATE_BOOKING_STATUS",
        entityType: "Booking",
        entityId: booking.id,
        metadata: { status: body.status },
      });
      if (body.status === "CONFIRMED") {
        await notifyBookingEvent("confirmed", booking.id).catch(() => {});
      } else if (body.status === "CANCELLED") {
        await notifyBookingEvent("cancelled", booking.id).catch(() => {});
      }
      return jsonOk({ booking });
    }

    if (body.action === "RESEND_BOOKING_WHATSAPP") {
      const booking = await prisma.booking.findUnique({
        where: { id: body.bookingId },
        include: { venue: true },
      });
      if (!booking) throw new AppError(ErrorCode.NOT_FOUND, 404, "Booking not found.");
      const dateStr = booking.startsAt.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      });
      const timeSlot = `${booking.startsAt.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
      })} - ${booking.endsAt.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
      })}`;
      const result = await sendWhatsAppBookingConfirmation({
        customerPhone: booking.customerPhone,
        customerName: booking.customerName,
        venueName: booking.venue.name,
        locality: booking.venue.locality,
        dateStr,
        timeSlot,
        guestCount: booking.guestCount,
        advanceAmount: Math.round(booking.advanceAmountPaise / 100),
        balanceAmount: Math.round(booking.remainingAmountPaise / 100),
        bookingNumber: booking.publicId,
      });
      return jsonOk({ result });
    }

    if (body.action === "TEST_MESSAGING") {
      let result: any;
      if (body.channel === "WHATSAPP_BOOKING") {
        result = await sendWhatsAppBookingConfirmation({
          customerPhone: body.phone,
          customerName: "Pavan",
          venueName: "Happigo 4K Private Theatre",
          locality: "Benz Circle",
          dateStr: "15 Dec 2026",
          timeSlot: "6:00 PM - 9:00 PM",
          guestCount: 12,
          advanceAmount: 1500,
          balanceAmount: 2499,
          bookingNumber: "HG-TEST01",
        });
      } else if (body.channel === "WHATSAPP_PARTNER") {
        result = await sendWhatsAppPartnerBookingAlert({
          ownerPhone: body.phone,
          ownerName: "Venue Partner",
          venueName: "Happigo 4K Private Theatre",
          customerName: "Pavan",
          customerPhone: body.phone,
          dateStr: "15 Dec 2026",
          timeSlot: "6:00 PM - 9:00 PM",
          guestCount: 12,
          balanceAmount: 2499,
          bookingNumber: "HG-TEST01",
        });
      } else {
        const testCode = String(Math.floor(100000 + Math.random() * 900000));
        result = await sendSmsOtp(body.phone, testCode);
        result = { ...result, testCode };
      }

      await writeAudit({
        actorId: admin.id,
        action: "ADMIN_TEST_MESSAGING",
        entityType: "Messaging",
        entityId: body.channel,
        metadata: { ok: result.ok, error: result.error ?? null },
      });

      return jsonOk({ result });
    }

    if (body.action === "UPDATE_TICKET_STATUS") {
      const ticket = await prisma.supportTicket.update({
        where: { id: body.ticketId },
        data: {
          status: body.status as SupportTicketStatus,
          assignedToId: admin.id,
        },
      });
      if (body.reply) {
        await prisma.supportMessage.create({
          data: {
            ticketId: ticket.id,
            authorId: admin.id,
            body: body.reply,
          },
        });
      }
      await writeAudit({
        actorId: admin.id,
        action: "ADMIN_UPDATE_TICKET",
        entityType: "SupportTicket",
        entityId: ticket.id,
        metadata: { status: body.status },
      });
      return jsonOk({ ticket });
    }

    return jsonOk({});
  } catch (error) {
    return jsonError(error);
  }
}
