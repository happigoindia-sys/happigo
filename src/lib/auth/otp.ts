import { createHash, randomInt } from "crypto";
import { prisma } from "@/lib/db";
import { AppError, ErrorCode } from "@/lib/errors";

function hashCode(code: string) {
  return createHash("sha256").update(code).digest("hex");
}

export async function issueEmailOtp(email: string, purpose: string, userId?: string) {
  const code = String(randomInt(100000, 999999));
  await prisma.emailOtp.create({
    data: {
      email: email.toLowerCase(),
      purpose,
      userId,
      codeHash: hashCode(code),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });
  return code;
}

export async function consumeEmailOtp(email: string, purpose: string, code: string) {
  const row = await prisma.emailOtp.findFirst({
    where: {
      email: email.toLowerCase(),
      purpose,
      consumedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });
  if (!row) throw new AppError(ErrorCode.INVALID_REQUEST, 400);
  if (row.attempts >= 5) throw new AppError(ErrorCode.RATE_LIMITED, 429);
  if (row.codeHash !== hashCode(code)) {
    await prisma.emailOtp.update({ where: { id: row.id }, data: { attempts: { increment: 1 } } });
    throw new AppError(ErrorCode.INVALID_REQUEST, 400);
  }
  await prisma.emailOtp.update({ where: { id: row.id }, data: { consumedAt: new Date() } });
  return row;
}
