import { logError, logInfo } from "@/lib/logger";
import { normalizeIndianMobile, sendFast2SmsWhatsAppTemplate } from "@/lib/whatsapp/send";

export interface SmsOtpResult {
  ok: boolean;
  provider: "2factor_sms" | "fast2sms_sms" | "fast2sms_whatsapp";
  requestId?: string;
  message?: string;
  error?: string;
  statusCode?: number;
  raw?: unknown;
}

/**
 * Send a 6-digit SMS OTP via 2Factor.in (Pre-approved Indian OTP route, zero DLT needed).
 * Endpoint: GET https://2factor.in/API/V1/{API_KEY}/SMS/+91{10_DIGIT}/{OTP_CODE}[/{TEMPLATE}]
 */
async function sendTwoFactorOtp(tenDigit: string, otpCode: string, apiKey: string): Promise<SmsOtpResult> {
  const template = process.env.TWO_FACTOR_OTP_TEMPLATE?.trim();
  const base = `https://2factor.in/API/V1/${encodeURIComponent(apiKey)}/SMS/+91${tenDigit}/${encodeURIComponent(otpCode)}`;
  const url = template ? `${base}/${encodeURIComponent(template)}` : base;

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    const succeeded = res.ok && String(data.Status || "").toLowerCase() === "success";

    if (!succeeded) {
      const errMsg =
        (typeof data.Details === "string" && data.Details) ||
        (typeof data.message === "string" && data.message) ||
        `2Factor returned HTTP ${res.status}`;
      logError("2factor_sms_otp_failed", new Error(errMsg), { status: res.status });
      return {
        ok: false,
        provider: "2factor_sms",
        error: errMsg,
        statusCode: res.status,
        raw: data,
      };
    }

    logInfo("2factor_sms_otp_sent", { sessionId: data.Details });
    return {
      ok: true,
      provider: "2factor_sms",
      requestId: typeof data.Details === "string" ? data.Details : undefined,
      message: "SMS OTP sent via 2Factor.in",
      raw: data,
    };
  } catch (err: any) {
    logError("2factor_sms_network_error", err, {});
    return {
      ok: false,
      provider: "2factor_sms",
      error: err?.message || "Network error contacting 2Factor.in SMS API.",
    };
  }
}

/**
 * Send a 6-digit Mobile OTP.
 * Priority:
 *  1. 2Factor.in SMS OTP (`TWO_FACTOR_API_KEY`) — instant Indian SMS OTP, no DLT needed
 *  2. Fast2SMS DLT SMS (`FAST2SMS_DLT_SENDER_ID` + `FAST2SMS_DLT_OTP_MESSAGE_ID`)
 *  3. Fast2SMS WhatsApp OTP Template (`FAST2SMS_WA_OTP_TEMPLATE_ID`) if configured
 *  4. Fast2SMS OTP SMS Route (`route: "otp"` on `/dev/bulkV2`)
 */
export async function sendSmsOtp(phone: string, otpCode: string): Promise<SmsOtpResult> {
  const tenDigit = normalizeIndianMobile(phone);
  if (!tenDigit) {
    return {
      ok: false,
      provider: "2factor_sms",
      error: "Please enter a valid 10-digit Indian mobile number.",
    };
  }

  // Priority 1: 2Factor.in SMS OTP
  const twoFactorKey = process.env.TWO_FACTOR_API_KEY?.trim();
  if (twoFactorKey) {
    return sendTwoFactorOtp(tenDigit, otpCode, twoFactorKey);
  }

  const apiKey = process.env.FAST2SMS_API_KEY?.trim();
  if (!apiKey) {
    logInfo("sms_otp_unconfigured", {});
    return {
      ok: false,
      provider: "fast2sms_sms",
      error: "SMS OTP provider is not configured.",
    };
  }

  const dltSenderId = process.env.FAST2SMS_DLT_SENDER_ID;
  const dltMessageId = process.env.FAST2SMS_DLT_OTP_MESSAGE_ID;
  const waOtpTemplateId = process.env.FAST2SMS_WA_OTP_TEMPLATE_ID;

  // Priority 3: WhatsApp OTP template if configured and DLT isn't set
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
