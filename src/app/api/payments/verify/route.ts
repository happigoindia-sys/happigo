import { z } from "zod";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { verifyPaymentWithProvider } from "@/lib/payments/razorpay";

const schema = z.object({
  razorpay_order_id: z.string(),
  razorpay_payment_id: z.string(),
  razorpay_signature: z.string(),
});

export async function POST(req: Request) {
  try {
    await requireUser();
    const body = schema.parse(await readJson(req));
    const booking = await verifyPaymentWithProvider(
      body.razorpay_order_id,
      body.razorpay_payment_id,
      body.razorpay_signature,
    );
    if (booking.status !== "CONFIRMED") {
      return jsonOk({ booking, confirmed: false });
    }
    return jsonOk({ booking, confirmed: true });
  } catch (error) {
    return jsonError(error);
  }
}
