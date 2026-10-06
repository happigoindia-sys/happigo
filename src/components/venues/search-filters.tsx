import Link from "next/link";

export function SearchFilters({ city }: { city: string }) {
  const types = [
    ["", "Any type"],
    ["PRIVATE_THEATRE", "Private theatre"],
    ["PARTY_HALL", "Party hall"],
    ["CELEBRATION_SPACE", "Celebration space"],
    ["BIRTHDAY_VENUE", "Birthday venue"],
  ];
  return (
    <aside className="hidden md:block">
      <p className="text-sm font-medium">Filters</p>
      <div className="mt-3 space-y-2 text-sm">
        {types.map(([type, label]) => (
          <Link
            key={label}
            href={`/venues/${city}${type ? `?type=${type}` : ""}`}
            className="block rounded-xl border border-line bg-surface px-3 py-2"
          >
            {label}
          </Link>
        ))}
      </div>
    </aside>
  );
}
