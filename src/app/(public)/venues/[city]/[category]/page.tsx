import { redirect } from "next/navigation";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ city: string; category: string }>;
}) {
  const { city, category } = await params;
  const map: Record<string, string> = {
    "private-theatres": "PRIVATE_THEATRE",
    "party-halls": "PARTY_HALL",
    "celebration-spaces": "CELEBRATION_SPACE",
  };
  const type = map[category] ?? "";
  redirect(`/venues/${city}${type ? `?type=${type}` : ""}`);
}
