import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { AccountHub } from "./account-hub";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Account · Happigo",
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; setup?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/account");
  }

  const sp = await searchParams;

  const [profile, bookings, notifications, tickets] = await Promise.all([
    prisma.user.findUnique({
      where: { id: user.id },
      select: {
        name: true,
        email: true,
        phone: true,
        imageUrl: true,
        emailVerified: true,
      },
    }),
    prisma.booking.findMany({
      where: { customerId: user.id },
      include: {
        venue: { select: { name: true, slug: true, locality: true } },
        space: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.notification
      .findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 25,
      })
      .catch(() => []),
    prisma.supportTicket
      .findMany({
        where: { customerId: user.id },
        orderBy: { createdAt: "desc" },
        take: 15,
      })
      .catch(() => []),
  ]);

  const activeProfile = profile ?? {
    name: user.name,
    email: user.email,
    phone: null,
    imageUrl: null,
    emailVerified: null,
  };

  const needsSetup = !activeProfile.emailVerified || !activeProfile.phone;

  return (
    <AccountHub
      initialTab={sp.tab || "bookings"}
      profile={{
        name: activeProfile.name,
        email: activeProfile.email,
        phone: activeProfile.phone ?? "",
        imageUrl: activeProfile.imageUrl ?? null,
        isVerified: Boolean(activeProfile.emailVerified),
        needsSetup,
      }}
      bookings={bookings.map((b) => ({
        id: b.id,
        publicId: b.publicId,
        status: b.status,
        startsAt: b.startsAt.toISOString(),
        guestCount: b.guestCount,
        occasion: b.occasion,
        totalAmountPaise: b.totalAmountPaise,
        paidAmountPaise: b.paidAmountPaise,
        venueName: b.venue.name,
        venueSlug: b.venue.slug,
        venueLocality: b.venue.locality,
        spaceName: b.space?.name ?? null,
      }))}
      initialNotifications={notifications.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        type: n.type,
        status: n.status,
        createdAt: n.createdAt.toISOString(),
      }))}
      initialTickets={tickets.map((t) => ({
        id: t.id,
        subject: t.subject,
        body: t.body,
        status: t.status,
        createdAt: t.createdAt.toISOString(),
      }))}
    />
  );
}
