import Link from "next/link";
import { Button } from "@/components/ui/primitives";
import { Search, CalendarCheck, CreditCard, PartyPopper, Store, Clock, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "How It Works · Happigo Vijayawada",
  description: "Learn how to find, reserve, and celebrate at private theatres, party halls, and celebration venues in Vijayawada with Happigo.",
};

export default function HowItWorksPage() {
  const customerSteps = [
    {
      icon: Search,
      title: "1. Discover & Filter",
      desc: "Explore verified celebration spaces across Vijayawada — from luxury private mini-theatres to banquet party halls. Filter by guest count, occasion, locality, and budget.",
    },
    {
      icon: CalendarCheck,
      title: "2. Real-Time Slot Availability",
      desc: "No more waiting for phone callbacks. Check accurate, real-time live availability slots for your specific date and duration.",
    },
    {
      icon: CreditCard,
      title: "3. Instant Hold & 30% Advance",
      desc: "Reserve your slot immediately with an automatic 15-minute hold. Pay a transparent 30% advance deposit via Razorpay UPI, cards, or net banking.",
    },
    {
      icon: PartyPopper,
      title: "4. Celebrate Stress-Free",
      desc: "Receive instant WhatsApp & SMS confirmation with venue address, check-in instructions, and host contact. Pay the balance on-site.",
    },
  ];

  const ownerBenefits = [
    {
      icon: Store,
      title: "Zero Double-Bookings",
      desc: "Our automated inventory engine locks slots instantly, preventing accidental overlaps between online reservations and walk-ins.",
    },
    {
      icon: Clock,
      title: "Automated Buffer Times",
      desc: "Set automatic cleaning and transition buffers (e.g. 30 mins) between bookings so your hall is always fresh.",
    },
    {
      icon: ShieldCheck,
      title: "Guaranteed Advance Payouts",
      desc: "Direct online advance deposits secure your slot revenue and minimize last-minute customer no-shows.",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 md:py-16">
      <div className="text-center">
        <p className="text-xs uppercase tracking-widest text-accent font-semibold">Seamless Celebrations</p>
        <h1 className="mt-3 text-3xl md:text-5xl font-bold tracking-tight">
          How Happigo Works
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-muted text-base md:text-lg">
          We bring Vijayawada’s top private theatres, birthday halls, and celebration spaces together with verified slots and instant booking.
        </p>
      </div>

      {/* For Customers */}
      <section className="mt-16">
        <h2 className="text-xl font-bold md:text-2xl">For Party Hosts & Planners</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {customerSteps.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="rounded-3xl border border-line bg-surface p-6 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-semibold text-lg">{s.title}</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center">
          <Link href="/venues/vijayawada">
            <Button className="px-6 py-3">Explore Venues in Vijayawada</Button>
          </Link>
        </div>
      </section>

      {/* For Venue Owners */}
      <section className="mt-20 rounded-3xl border border-line bg-stone-50 p-8 md:p-12">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-widest text-accent font-semibold">For Venue Partners</p>
          <h2 className="mt-2 text-2xl md:text-3xl font-bold">List your venue & fill your slots</h2>
          <p className="mt-3 text-muted text-sm md:text-base leading-relaxed">
            Whether you operate a private theatre in Benz Circle, a party hall in Moghalrajpuram, or a terrace venue in Kanuru, join Vijayawada’s dedicated celebration network.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {ownerBenefits.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="rounded-2xl border border-line bg-white p-5">
                <Icon className="h-6 w-6 text-accent" />
                <h3 className="mt-3 font-semibold text-base">{b.title}</h3>
                <p className="mt-1.5 text-xs text-muted leading-relaxed">{b.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-8">
          <Link href="/owner/onboarding">
            <Button variant="secondary" className="px-6">Become a Partner</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
