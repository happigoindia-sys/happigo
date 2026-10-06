import { jsonError, jsonOk } from "@/lib/api";
import { destroySession } from "@/lib/auth/session";

export async function POST() {
  try {
    await destroySession();
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
