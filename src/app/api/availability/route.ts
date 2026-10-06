import { jsonError, jsonOk } from "@/lib/api";
import { getSpaceAvailability } from "@/lib/availability/engine";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const spaceId = url.searchParams.get("spaceId");
    const date = url.searchParams.get("date");
    const duration = url.searchParams.get("duration");
    if (!spaceId || !date) {
      return jsonError(new Error("spaceId and date required"));
    }
    const slots = await getSpaceAvailability(
      spaceId,
      new Date(`${date}T00:00:00`),
      duration ? Number(duration) : undefined,
    );
    return jsonOk({ slots });
  } catch (error) {
    return jsonError(error);
  }
}
