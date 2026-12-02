import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button, StatusBadge } from "@/components/ui/primitives";
import { formatInrFromPaise } from "@/lib/utils";
import { Calendar, Users, MapPin, CalendarX, Clock } from "lucide-react";
import { AccountProfileClient } from "./account-profile-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Account · Happigo",
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/account");
  }

  const [profile, bookings] = await Promise.all([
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
        package: { select: { name: true } },
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    }),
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
    <div className="mx-auto max-w-4xl px-4 py-10">
      <AccountProfileClient
        initialName={activeProfile.name}
        email={activeProfile.email}
        initialPhone={activeProfile.phone ?? ""}
        imageUrl={activeProfile.imageUrl ?? null}
        isVerified={Boolean(activeProfile.emailVerified)}
        needsSetup={needsSetup}
      />

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#222222] flex items-center gap-2">
            <span>My Bookings &amp; Passes</span>
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-[#FF6A00]">
              {bookings.length}
            </span>
          </h2>
          <Link
            href="/venues/vijayawada"
            className="text-xs font-semibold text-[#FF6A00] hover:underline"
          >
            Explore Spaces →
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-zinc-200 bg-white p-12 text-center shadow-xs">
            <CalendarX className="mx-auto h-10 w-10 text-zinc-400" />
            <h3 className="mt-3 text-lg font-bold text-[#222222]">No bookings yet</h3>
            <p className="mt-1 text-sm text-zinc-500 max-w-md mx-auto">
              You haven&apos;t reserved any celebration spaces yet. Explore Vijayawada&apos;s best 4K private theatres, rooftops, and party halls to get started.
            </p>
            <div className="mt-6">
              <Link href="/venues/vijayawada">
                <Button className="bg-[#FF6A00] hover:bg-[#E65100] text-white">
                  Browse Spaces
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:border-orange-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-3">
                  <div>
                    <Link
                      href={`/venue/${b.venue.slug}`}
                      className="font-bold text-lg text-[#222222] hover:text-[#FF6A00] transition"
                    >
                      {b.venue.name}
                    </Link>
                    <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3.5 w-3.5 text-[#FF6A00]" /> {b.venue.locality}, Vijayawada
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={b.status} />
                    <span className="font-mono text-xs text-zinc-500">ID: {b.publicId}</span>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs text-zinc-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#FF6A00]" />
                    <div>
                      <span className="text-zinc-400 block text-[11px]">Event Date</span>
                      <span className="font-medium text-zinc-900">
                        {new Date(b.startsAt).toLocaleDateString("en-IN", {
                          weekday: "short",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#FF6A00]" />
                    <div>
                      <span className="text-zinc-400 block text-[11px]">Time</span>
                      <span className="font-medium text-zinc-900">
                        {new Date(b.startsAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#FF6A00]" />
                    <div>
                      <span className="text-zinc-400 block text-[11px]">Guests &amp; Occasion</span>
                      <span className="font-medium text-zinc-900">
                        {b.guestCount} guests · {b.occasion || "Celebration"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between border-t border-zinc-100 pt-3 text-xs">
                  <div>
                    <span className="text-zinc-500">Total: </span>
                    <span className="font-semibold text-zinc-900">{formatInrFromPaise(b.totalAmountPaise)}</span>
                    <span className="text-zinc-500 ml-3">Paid: </span>
                    <span className="font-semibold text-emerald-700">{formatInrFromPaise(b.paidAmountPaise)}</span>
                  </div>
                  <Link
                    href={`/venue/${b.venue.slug}`}
                    className="text-[#FF6A00] font-semibold hover:underline"
                  >
                    View Space Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
