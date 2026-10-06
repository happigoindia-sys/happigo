import { jsonError, jsonOk } from "@/lib/api";
import { getPublicVenue } from "@/lib/venues/search";
import { AppError, ErrorCode } from "@/lib/errors";

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await ctx.params;
    const venue = await getPublicVenue(slug);
    if (!venue) throw new AppError(ErrorCode.VENUE_NOT_FOUND, 404);
    return jsonOk(venue);
  } catch (error) {
    return jsonError(error);
  }
}
