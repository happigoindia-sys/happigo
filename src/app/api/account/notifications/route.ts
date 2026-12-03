import { jsonError, jsonOk } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

export async function PATCH() {
  try {
    const user = await requireUser();
    await prisma.notification.updateMany({
      where: {
        userId: user.id,
        status: { not: "READ" },
      },
      data: {
        status: "READ",
        readAt: new Date(),
      },
    });
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
