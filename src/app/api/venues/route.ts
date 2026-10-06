import { jsonError, jsonOk } from "@/lib/api";
import { searchVenues } from "@/lib/venues/search";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const result = await searchVenues({
      city: url.searchParams.get("city") ?? "vijayawada",
      occasion: url.searchParams.get("occasion") ?? undefined,
      guests: url.searchParams.get("guests") ? Number(url.searchParams.get("guests")) : undefined,
      maxBudgetPaise: url.searchParams.get("budget")
        ? Number(url.searchParams.get("budget")) * 100
        : undefined,
      venueType: url.searchParams.get("type") ?? undefined,
      q: url.searchParams.get("q") ?? undefined,
      minRating: url.searchParams.get("rating") ? Number(url.searchParams.get("rating")) : undefined,
      page: url.searchParams.get("page") ? Number(url.searchParams.get("page")) : 1,
    });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
