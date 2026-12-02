import { jsonError, jsonOk } from "@/lib/api";
import { prisma } from "@/lib/db";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id || id.startsWith("default-")) {
      return jsonOk({ tracked: false });
    }
    await prisma.venuePromotion.updateMany({
      where: { id, status: "APPROVED" },
      data: { clicks: { increment: 1 } },
    });
    return jsonOk({ tracked: true });
  } catch (error) {
    return jsonError(error);
  }
}
