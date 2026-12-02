import { z } from "zod";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(20).optional().or(z.literal("")),
});

export async function PATCH(req: Request) {
  try {
    const user = await requireUser();
    const body = updateProfileSchema.parse(await readJson(req));

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: body.name,
        phone: body.phone ? body.phone : null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        emailVerified: true,
      },
    });

    return jsonOk({ ok: true, user: updated });
  } catch (error) {
    return jsonError(error);
  }
}
