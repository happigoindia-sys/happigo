import { createRemoteJWKSet, jwtVerify } from "jose";
import { normalizeIndianMobile } from "@/lib/whatsapp/send";
import { AppError, ErrorCode } from "@/lib/errors";

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")
);

export interface VerifiedFirebasePhone {
  uid: string;
  phoneNumberE164: string;
  tenDigit: string;
}

/**
 * Cryptographically verifies a Firebase Auth ID token using Google's official JWKS endpoint
 * and extracts the verified phone number.
 */
export async function verifyFirebasePhoneIdToken(idToken: string): Promise<VerifiedFirebasePhone> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  if (!projectId) {
    throw new AppError(ErrorCode.INVALID_REQUEST, 500, "Firebase project ID is not configured.");
  }

  try {
    const { payload } = await jwtVerify(idToken, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      algorithms: ["RS256"],
    });

    const uid = typeof payload.sub === "string" && payload.sub.length > 0 ? payload.sub : null;
    const phoneNumberE164 =
      typeof payload.phone_number === "string" && payload.phone_number.length > 0
        ? payload.phone_number
        : null;

    if (!uid || !phoneNumberE164) {
      throw new AppError(ErrorCode.UNAUTHORIZED, 401, "Verified phone number missing from Firebase token.");
    }

    const tenDigit = normalizeIndianMobile(phoneNumberE164);
    if (!tenDigit) {
      throw new AppError(ErrorCode.INVALID_REQUEST, 400, "Only Indian (+91) mobile numbers are supported.");
    }

    return { uid, phoneNumberE164, tenDigit };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(ErrorCode.UNAUTHORIZED, 401, "Invalid or expired Firebase phone verification token.");
  }
}
