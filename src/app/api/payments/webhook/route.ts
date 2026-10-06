import { jsonError, jsonOk } from "@/lib/api";
import { handleRazorpayWebhook, verifyWebhookSignature } from "@/lib/payments/razorpay";
import { AppError, ErrorCode } from "@/lib/errors";

export async function POST(req: Request) {
  try {
    const raw = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    verifyWebhookSignature(raw, signature);
    const payload = JSON.parse(raw) as {
      event: string;
      payload?: Record<string, unknown>;
    } & Record<string, unknown>;
    const eventId =
      (payload as { payload?: { payment?: { entity?: { id?: string } } } }).payload?.payment?.entity?.id +
        ":" +
        payload.event || crypto.randomUUID();
    if (!payload.event) throw new AppError(ErrorCode.INVALID_REQUEST, 400);
    const result = await handleRazorpayWebhook(String(eventId), payload.event, payload);
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
