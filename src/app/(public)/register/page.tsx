"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ConfirmationResult } from "firebase/auth";
import { Button, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-modal";
import { Mail, Lock, User, Phone, KeyRound, ArrowLeft, Smartphone } from "lucide-react";
import {
  clearRecaptchaVerifier,
  friendlyFirebasePhoneError,
  isFirebasePhoneConfigured,
  sendFirebasePhoneOtp,
} from "@/lib/firebase/client";

type VerifyChannel = "phone" | "email";

export default function RegisterPage() {
  const router = useRouter();
  const toast = useToast();

  const [channel, setChannel] = useState<VerifyChannel>("phone");
  const [step, setStep] = useState<"details" | "otp">("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const confirmationRef = useRef<ConfirmationResult | null>(null);

  useEffect(() => {
    return () => {
      clearRecaptchaVerifier();
    };
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => (c <= 1 ? 0 : c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const sendSignupOtp = async () => {
    setErrorMsg(null);
    if (name.trim().length < 2) {
      const m = "Please enter your full name.";
      setErrorMsg(m);
      toast(m);
      return;
    }
    if (channel === "phone" && phone.replace(/\D/g, "").length < 10) {
      const m = "Please enter a valid 10-digit Indian mobile number.";
      setErrorMsg(m);
      toast(m);
      return;
    }
    if (channel === "email" && !email.includes("@")) {
      const m = "Please enter a valid email address.";
      setErrorMsg(m);
      toast(m);
      return;
    }
    if (password.length < 10 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      const m = "Password must be at least 10 characters with uppercase, lowercase, and a number.";
      setErrorMsg(m);
      toast(m);
      return;
    }

    setLoading(true);
    setDevCodeHint(null);
    try {
      const cleanTen = phone.replace(/\D/g, "").slice(-10);

      if (channel === "phone") {
        // 1. Pre-check duplicate mobile in Happigo DB
        const checkRes = await fetch("/api/auth/firebase-phone?action=check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: cleanTen, purpose: "signup" }),
        });
        const checkData = await checkRes.json();
        if (!checkRes.ok) {
          throw new Error(checkData.error?.message || "Could not verify mobile number.");
        }

        // 2. Send REAL SMS via Firebase Phone Auth
        if (!isFirebasePhoneConfigured()) {
          throw new Error("Mobile SMS OTP is not configured yet. Please switch to Email OTP.");
        }
        const confirmation = await sendFirebasePhoneOtp(cleanTen, "firebase-recaptcha-container");
        confirmationRef.current = confirmation;
        setStep("otp");
        setCooldown(30);
        toast(`6-digit SMS OTP sent to +91 ${cleanTen}`);
        return;
      }

      // Email OTP signup
      const res = await fetch("/api/auth/otp?action=request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: "email", email: email.trim(), purpose: "signup" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.message || "Could not send verification OTP.");
      }
      const payload = data.data ?? data;
      if (payload.devCode) setDevCodeHint(String(payload.devCode));
      setStep("otp");
      setCooldown(30);
      toast(`6-digit OTP sent to ${email.trim()}`);
    } catch (err: any) {
      const m = err?.code?.startsWith?.("auth/")
        ? friendlyFirebasePhoneError(err)
        : err?.message || "Failed to send OTP.";
      setErrorMsg(m);
      toast(m);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendSignupOtp();
  };

  const handleCompleteRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      if (channel === "phone") {
        if (!confirmationRef.current) {
          throw new Error("SMS verification session expired. Please request a fresh OTP.");
        }
        const cred = await confirmationRef.current.confirm(otpCode.trim());
        const idToken = await cred.user.getIdToken();

        const res = await fetch("/api/auth/firebase-phone?action=verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idToken,
            purpose: "signup",
            name: name.trim(),
            email: email.trim(),
            password,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error?.message || data.message || "Could not complete signup.");
        }
        toast(`Welcome to Happigo, ${name.trim()}!`);
        router.push("/account");
        router.refresh();
        return;
      }

      // Email OTP complete registration
      const cleanTen = phone.replace(/\D/g, "").slice(-10);
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "email",
          name: name.trim(),
          email: email.trim(),
          phone: cleanTen || phone.trim(),
          password,
          otpCode: otpCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.message || "Invalid OTP or registration details.");
      }
      toast(`Welcome to Happigo, ${name.trim()}!`);
      router.push("/account");
      router.refresh();
    } catch (err: any) {
      const m = err?.code?.startsWith?.("auth/")
        ? friendlyFirebasePhoneError(err)
        : err?.message || "Failed to create account.";
      setErrorMsg(m);
      toast(m);
    } finally {
      setLoading(false);
    }
  };

  const cleanTen = phone.replace(/\D/g, "").slice(-10);

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-zinc-200 bg-white p-7 sm:p-9 shadow-sm">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#222222] tracking-tight">
            Create your Happigo account
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            Choose Mobile SMS OTP or Email OTP verification to get started
          </p>
        </div>

        <div className="mt-6">
          <GoogleSignInButton label="Continue with Google" />

          <div className="relative my-5 text-center text-xs">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-200" />
            </div>
            <span className="relative bg-white px-3 text-zinc-400 font-medium uppercase tracking-wider text-[10px]">
              OR VERIFY VIA
            </span>
          </div>

          {/* Customer Choice Toggle: Mobile OTP vs Email OTP */}
          <div className="grid grid-cols-2 rounded-lg bg-zinc-100 p-1 text-xs font-semibold mb-5">
            <button
              type="button"
              onClick={() => {
                setChannel("phone");
                setStep("details");
                setOtpCode("");
                setErrorMsg(null);
                confirmationRef.current = null;
              }}
              className={`rounded-md py-2 transition cursor-pointer ${
                channel === "phone"
                  ? "bg-white text-[#FF6A00] shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Mobile OTP
            </button>
            <button
              type="button"
              onClick={() => {
                setChannel("email");
                setStep("details");
                setOtpCode("");
                setErrorMsg(null);
                confirmationRef.current = null;
              }}
              className={`rounded-md py-2 transition cursor-pointer ${
                channel === "email"
                  ? "bg-white text-[#FF6A00] shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Email OTP
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 space-y-2">
              <p className="font-medium">{errorMsg}</p>
              {channel === "phone" && (
                <button
                  type="button"
                  onClick={() => {
                    setChannel("email");
                    setStep("details");
                    setErrorMsg(null);
                  }}
                  className="font-bold text-[#FF6A00] hover:underline cursor-pointer"
                >
                  Switch to Email OTP instead &rarr;
                </button>
              )}
            </div>
          )}
        </div>

        {step === "details" ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                <User className="h-3.5 w-3.5 text-zinc-400" />
                Full Name
              </label>
              <Input
                type="text"
                placeholder="e.g. Suresh Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5"
                required
              />
            </div>

            {channel === "phone" ? (
              <>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                    <Smartphone className="h-3.5 w-3.5 text-[#FF6A00]" />
                    Mobile Number (SMS OTP &amp; WhatsApp pass)
                  </label>
                  <div className="mt-1.5 flex items-center rounded-xl border border-zinc-200 bg-white focus-within:border-[#FF6A00] focus-within:ring-2 focus-within:ring-orange-100 overflow-hidden">
                    <span className="px-3 py-2.5 text-xs font-bold text-zinc-600 bg-zinc-50 border-r border-zinc-200 select-none">
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      className="w-full px-3 py-2.5 text-sm text-[#222222] outline-none bg-transparent"
                      required
                      autoComplete="tel-national"
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                    <Mail className="h-3.5 w-3.5 text-zinc-400" />
                    Email Address <span className="font-normal text-zinc-400">(optional)</span>
                  </label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                    <Mail className="h-3.5 w-3.5 text-[#FF6A00]" />
                    Email Address (OTP will be sent here)
                  </label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5"
                    required
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                    <Phone className="h-3.5 w-3.5 text-zinc-400" />
                    Mobile Number <span className="font-normal text-zinc-400">(for WhatsApp booking pass)</span>
                  </label>
                  <Input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    className="mt-1.5"
                  />
                </div>
              </>
            )}

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                <Lock className="h-3.5 w-3.5 text-zinc-400" />
                Password (min 10 chars, upper, lower &amp; number)
              </label>
              <Input
                type="password"
                placeholder="••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#FF6A00] hover:bg-[#E65100] text-white font-bold py-3 mt-2"
            >
              {loading
                ? "Sending Verification OTP..."
                : channel === "phone"
                  ? "Send Mobile SMS OTP"
                  : "Send Email OTP"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleCompleteRegister} className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-orange-50/70 border border-orange-200 px-3 py-2 text-xs">
              <span className="text-zinc-700 truncate">
                {channel === "phone" ? (
                  <>
                    SMS OTP sent to <strong>+91 {cleanTen}</strong>
                  </>
                ) : (
                  <>
                    Email OTP sent to <strong>{email}</strong>
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={() => {
                  setStep("details");
                  setErrorMsg(null);
                }}
                className="inline-flex items-center gap-1 font-bold text-[#FF6A00] hover:underline shrink-0 ml-2 cursor-pointer"
              >
                <ArrowLeft className="h-3 w-3" /> Edit
              </button>
            </div>

            {devCodeHint && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                Local dev OTP code: <strong className="tracking-widest">{devCodeHint}</strong>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                  <KeyRound className="h-3.5 w-3.5 text-[#FF6A00]" />
                  Enter 6-Digit {channel === "phone" ? "SMS" : "Email"} OTP
                </label>
                <button
                  type="button"
                  disabled={loading || cooldown > 0}
                  onClick={sendSignupOtp}
                  className="text-[11px] font-bold text-[#FF6A00] hover:underline disabled:text-zinc-400 cursor-pointer"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
                </button>
              </div>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="mt-1.5 text-center tracking-[0.35em] font-bold text-base"
                required
                autoComplete="one-time-code"
              />
            </div>

            <Button
              type="submit"
              disabled={loading || otpCode.length !== 6}
              className="w-full bg-[#FF6A00] hover:bg-[#E65100] text-white font-bold py-3"
            >
              {loading ? "Verifying & Creating Account..." : "Verify OTP & Create Account"}
            </Button>
          </form>
        )}

        <div className="mt-6 border-t border-zinc-100 pt-5 text-center text-xs text-zinc-500">
          <span>Already have an account? </span>
          <Link href="/login" className="font-bold text-[#FF6A00] hover:underline">
            Sign in
          </Link>
        </div>

        {/* Invisible Firebase reCAPTCHA mount point */}
        <div id="firebase-recaptcha-container" />
      </div>
    </div>
  );
}
