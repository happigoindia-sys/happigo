import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <p className="text-lg font-semibold">Party Venue</p>
          <p className="mt-2 text-sm text-muted">
            Vijayawada-first marketplace for birthday venues, private theatres, and small celebrations.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-medium">Explore</p>
          <div className="mt-3 flex flex-col gap-2 text-muted">
            <Link href="/venues/vijayawada">All Vijayawada venues</Link>
            <Link href="/venues/vijayawada/private-theatres">Private theatres</Link>
            <Link href="/venues/vijayawada/party-halls">Party halls</Link>
          </div>
        </div>
        <div className="text-sm">
          <p className="font-medium">Partners</p>
          <div className="mt-3 flex flex-col gap-2 text-muted">
            <Link href="/owner/onboarding">List your venue</Link>
            <Link href="/how-it-works">How it works</Link>
          </div>
        </div>
        <div className="text-sm text-muted">
          <p className="font-medium text-ink">Trust</p>
          <p className="mt-3">Verified listings, accurate availability, and booking-linked reviews.</p>
        </div>
      </div>
    </footer>
  );
}
