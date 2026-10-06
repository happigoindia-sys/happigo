import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button, StatusBadge } from "@/components/ui/primitives";
import { formatInrFromPaise } from "@/lib/utils";
import { Calendar, Users, MapPin, Sparkles, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Account · Party Venue",
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/account");
  }

  const bookings = await prisma.booking.findMany({
    where: { customerId: user.id },
    include: {
      venue: { select: { name: true, slug: true, locality: true } },
      space: { select: { name: true } },
      package: { select: { name: true } },
      payments: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-line pb-8">
        <div>
          <span className="text-xs uppercase tracking-widest text-accent font-semibold">User Dashboard</span>
          <h1 className="mt-1 text-2xl md:text-3xl font-bold">{user.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {user.email} · Role: <span className="font-semibold">{user.role}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <form action="/api/auth/logout" method="POST">
            <Button variant="ghost" type="submit" className="text-xs h-9">
              Sign out
            </Button>
          </form>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <span>My Reservations & Holds</span>
          <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-600">
            {bookings.length}
          </span>
        </h2>

        {bookings.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-line bg-surface p-12 text-center">
            <Sparkles className="mx-auto h-10 w-10 text-muted" />
            <h3 className="mt-3 text-lg font-semibold">No bookings yet</h3>
            <p className="mt-1 text-sm text-muted max-w-md mx-auto">
              You haven't reserved any celebration spaces yet. Explore Vijayawada's best private theatres and party halls to get started.
            </p>
            <div className="mt-6">
              <Link href="/venues/vijayawada">
                <Button>Browse Venues</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-line bg-surface p-5 transition hover:border-stone-400"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                  <div>
                    <Link
                      href={`/venue/${b.venue.slug}`}
                      className="font-semibold text-lg hover:text-accent"
                    >
                      {b.venue.name}
                    </Link>
                    <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3.5 w-3.5" /> {b.venue.locality}, Vijayawada
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={b.status} />
                    <span className="font-mono text-xs text-muted">ID: {b.publicId}</span>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs text-stone-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-accent" />
                    <div>
                      <span className="text-muted block text-[11px]">Event Date</span>
                      <span className="font-medium text-ink">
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
                    <Clock className="h-4 w-4 text-accent" />
                    <div>
                      <span className="text-muted block text-[11px]">Time</span>
                      <span className="font-medium text-ink">
                        {new Date(b.startsAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-accent" />
                    <div>
                      <span className="text-muted block text-[11px]">Guests & Occasion</span>
                      <span className="font-medium text-ink">
                        {b.guestCount} guests · {b.occasion || "Celebration"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between border-t border-line/60 pt-3 text-xs">
                  <div>
                    <span className="text-muted">Total: </span>
                    <span className="font-semibold text-ink">{formatInrFromPaise(b.totalAmountPaise)}</span>
                    <span className="text-muted ml-3">Paid: </span>
                    <span className="font-semibold text-emerald-700">{formatInrFromPaise(b.paidAmountPaise)}</span>
                  </div>
                  <Link
                    href={`/venue/${b.venue.slug}`}
                    className="text-accent font-medium hover:underline"
                  >
                    View Venue Details →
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
