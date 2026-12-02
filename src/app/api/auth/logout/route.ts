import { NextResponse } from "next/server";
import { jsonError, jsonOk } from "@/lib/api";
import { destroySession } from "@/lib/auth/session";

async function handleLogout(req: Request) {
  await destroySession();
  const accept = req.headers.get("accept") || "";
  if (accept.includes("text/html")) {
    return NextResponse.redirect(new URL("/", req.url), 303);
  }
  return jsonOk({ ok: true });
}

export async function POST(req: Request) {
  try {
    return await handleLogout(req);
  } catch (error) {
    return jsonError(error);
  }
}

export async function GET(req: Request) {
  try {
    await destroySession();
    return NextResponse.redirect(new URL("/", req.url), 303);
  } catch (error) {
    return jsonError(error);
  }
}
