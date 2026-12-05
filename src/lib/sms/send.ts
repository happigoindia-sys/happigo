import { logError, logInfo } from "@/lib/logger";
import { normalizeIndianMobile, sendFast2SmsWhatsAppTemplate } from "@/lib/whatsapp/send";

export interface Fast2SmsOtpResult {
  ok: boolean;
  provider: "fast2sms_sms" | "fast2sms_whatsapp";
  requestId?: string;
  message?: string;
  error?: string;
  statusCode?: number;
  raw?: unknown;
}

/**
 * Send a 6-digit Mobile OTP via Fast2SMS.
 * Priority:
 *  1. DLT SMS (`FAST2SMS_DLT_SENDER_ID` + `FAST2SMS_DLT_OTP_MESSAGE_ID`)
 *  2. WhatsApp OTP Template (`FAST2SMS_WA_OTP_TEMPLATE_ID`) if configured
 *  3. Fast2SMS OTP SMS Route (`route: "otp"` on `/dev/bulkV2`) — requires website verification in Fast2SMS OTP Message menu
 */
export async function sendSmsOtp(phone: string, otpCode: string): Promise<Fast2SmsOtpResult> {
  const apiKey = process.env.FAST2SMS_API_KEY;
  if (!apiKey) {
    logInfo("fast2sms_sms_unconfigured", {});
    return {
      ok: false,
      provider: "fast2sms_sms",
      error: "FAST2SMS_API_KEY is not configured.",
    };
  }

  const tenDigit = normalizeIndianMobile(phone);
  if (!tenDigit) {
    return {
      ok: false,
      provider: "fast2sms_sms",
      error: "Please enter a valid 10-digit Indian mobile number.",
    };
  }

  const dltSenderId = process.env.FAST2SMS_DLT_SENDER_ID;
  const dltMessageId = process.env.FAST2SMS_DLT_OTP_MESSAGE_ID;
  const waOtpTemplateId = process.env.FAST2SMS_WA_OTP_TEMPLATE_ID;

  // Option 2: WhatsApp OTP template if configured and DLT isn't set
  if (!dltSenderId && !dltMessageId && waOtpTemplateId) {
    const waRes = await sendFast2SmsWhatsAppTemplate({
      to: tenDigit,
      messageId: waOtpTemplateId,
      variables: [otpCode],
    });
    return {
      ok: waRes.ok,
      provider: "fast2sms_whatsapp",
      requestId: waRes.requestId,
      message: waRes.message,
      error: waRes.error,
      raw: waRes.raw,
    };
  }

  const payload =
    dltSenderId && dltMessageId
      ? {
          route: "dlt",
          sender_id: dltSenderId,
          message: dltMessageId,
          variables_values: otpCode,
          numbers: tenDigit,
        }
      : {
          route: "otp",
          variables_values: otpCode,
          numbers: tenDigit,
        };

  try {
    const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        authorization: apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    const succeeded = res.ok && (data.return === true || data.status === true);

    if (!succeeded) {
      const errMsg =
        (typeof data.message === "string" && data.message) ||
        (Array.isArray(data.message) && data.message.join(", ")) ||
        `Fast2SMS SMS returned HTTP ${res.status}`;
      logError("fast2sms_sms_otp_failed", new Error(errMsg), {
        status: res.status,
        statusCode: data.status_code,
      });
      return {
        ok: false,
        provider: "fast2sms_sms",
        error: errMsg,
        statusCode: typeof data.status_code === "number" ? data.status_code : res.status,
        raw: data,
      };
    }

    logInfo("fast2sms_sms_otp_sent", { requestId: data.request_id });
    return {
      ok: true,
      provider: "fast2sms_sms",
      requestId: data.request_id,
      message: Array.isArray(data.message) ? data.message.join(", ") : String(data.message || "SMS OTP sent"),
      raw: data,
    };
  } catch (err: any) {
    logError("fast2sms_sms_network_error", err, {});
    return {
      ok: false,
      provider: "fast2sms_sms",
      error: err?.message || "Network error contacting Fast2SMS SMS API.",
    };
  }
}
