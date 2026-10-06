import { jsonError, jsonOk } from "@/lib/api";
import { getEnv } from "@/lib/env";
import { prisma } from "@/lib/db";
import { expireHoldsForSpace } from "@/lib/availability/engine";
import { AppError, ErrorCode } from "@/lib/errors";

export async function POST(req: Request) {
  try {
    const secret = getEnv().CRON_SECRET;
    if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
      throw new AppError(ErrorCode.UNAUTHORIZED, 401);
    }
    const spaces = await prisma.space.findMany({ select: { id: true } });
    for (const space of spaces) {
      await prisma.$transaction((tx) => expireHoldsForSpace(tx, space.id));
    }
    return jsonOk({ expired: true, spaces: spaces.length });
  } catch (error) {
    return jsonError(error);
  }
}
