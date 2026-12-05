"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type Auth,
  type ConfirmationResult,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function isFirebasePhoneConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId);
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;

export function getFirebaseAuth(): Auth {
  if (!isFirebasePhoneConfigured()) {
    throw new Error("Firebase Phone Auth is not configured.");
  }
  if (!cachedApp) {
    cachedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }
  if (!cachedAuth) {
    cachedAuth = getAuth(cachedApp);
    cachedAuth.languageCode = "en";
  }
  return cachedAuth;
}

declare global {
  interface Window {
    __happigoRecaptcha?: RecaptchaVerifier | null;
  }
}

export function clearRecaptchaVerifier() {
  if (typeof window === "undefined") return;
  if (window.__happigoRecaptcha) {
    try {
      window.__happigoRecaptcha.clear();
    } catch {
      /* ignore */
    }
    window.__happigoRecaptcha = null;
  }
}

/**
 * Sends a real SMS OTP via Firebase Phone Auth to a 10-digit Indian mobile number (+91).
 */
export async function sendFirebasePhoneOtp(
  tenDigitIndianPhone: string,
  containerId = "firebase-recaptcha-container"
): Promise<ConfirmationResult> {
  const auth = getFirebaseAuth();
  clearRecaptchaVerifier();

  const host = document.getElementById(containerId);
  if (!host) {
    throw new Error("Verification widget container missing. Please refresh the page.");
  }
  // Always mount on a brand-new DOM element so reCAPTCHA never throws "already been rendered"
  host.innerHTML = "";
  const freshSlot = document.createElement("div");
  host.appendChild(freshSlot);

  const verifier = new RecaptchaVerifier(auth, freshSlot, {
    size: "invisible",
    callback: () => {},
    "expired-callback": () => {
      clearRecaptchaVerifier();
    },
  });
  window.__happigoRecaptcha = verifier;

  const formatted = `+91${tenDigitIndianPhone.replace(/\D/g, "").slice(-10)}`;
  try {
    return await signInWithPhoneNumber(auth, formatted, verifier);
  } catch (err) {
    clearRecaptchaVerifier();
    host.innerHTML = "";
    throw err;
  }
}

export function friendlyFirebasePhoneError(err: any): string {
  const code = String(err?.code || "");
  if (code === "auth/invalid-phone-number") {
    return "Please enter a valid 10-digit Indian mobile number.";
  }
  if (code === "auth/invalid-verification-code") {
    return "Incorrect 6-digit SMS OTP. Please check the message and try again.";
  }
  if (code === "auth/code-expired") {
    return "That SMS OTP expired. Tap Resend OTP to get a fresh code.";
  }
  if (code === "auth/too-many-requests") {
    return "Too many SMS requests from this device. Please wait a bit or use Email OTP.";
  }
  if (code === "auth/operation-not-allowed") {
    return "India (+91) SMS is not enabled on Firebase yet. Please switch to Email OTP or enable India in Firebase SMS Region Policy.";
  }
  if (code === "auth/quota-exceeded" || code === "auth/billing-not-enabled") {
    return "Daily free SMS quota reached. Please switch to Email OTP or Google Sign-In.";
  }
  if (code === "auth/unauthorized-domain") {
    return "This domain is not authorized in Firebase yet. Please use Email OTP or add this domain in Firebase Authorized Domains.";
  }
  if (code === "auth/captcha-check-failed" || code === "auth/invalid-app-credential") {
    return "Security verification failed. Please refresh the page and try again, or use Email OTP.";
  }
  return err?.message || "Could not send SMS OTP right now. Please try Email OTP instead.";
}
