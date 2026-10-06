import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError, ErrorCode, toPublicError } from "@/lib/errors";
import { logError } from "@/lib/logger";
import { getCurrentUser, type AuthUser } from "@/lib/auth/session";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function jsonError(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: { code: ErrorCode.INVALID_REQUEST, message: "Please check the details and try again." } },
      { status: 400 },
    );
  }
  if (!(error instanceof AppError)) {
    logError("unhandled_api_error", error);
  }
  const pub = toPublicError(error);
  return NextResponse.json(pub, { status: pub.status });
}

export async function readJson<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new AppError("INVALID_REQUEST", 400);
  }
}

export async function withAuth(
  handler: (user: AuthUser, req: Request) => Promise<NextResponse>,
  req: Request,
) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", 401);
    return await handler(user, req);
  } catch (error) {
    return jsonError(error);
  }
}
