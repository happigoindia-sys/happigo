import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  subject: z.string().min(4),
  body: z.string().min(10),
  venueId: z.string().optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const tickets = await prisma.supportTicket.findMany({
      where: user.role === "PLATFORM_ADMIN" ? undefined : { customerId: user.id },
      include: { messages: true },
      orderBy: { createdAt: "desc" },
    });
    return jsonOk({ tickets });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await readJson(req));
    const ticket = await prisma.supportTicket.create({
      data: {
        customerId: user.id,
        venueId: body.venueId,
        subject: body.subject,
        body: body.body,
      },
    });
    return jsonOk({ ticket }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
