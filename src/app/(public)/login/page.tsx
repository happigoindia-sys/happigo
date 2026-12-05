"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ConfirmationResult } from "firebase/auth";
import { Button, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { Lock, Mail, User, Phone, KeyRound, ArrowLeft, Smartphone } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-modal";
import {
  clearRecaptchaVerifier,
  friendlyFirebasePhoneError,
  isFirebasePhoneConfigured,
  sendFirebasePhoneOtp,
} from "@/lib/firebase/client";

type LoginMode = "phone_otp" | "email_otp" | "password";

export default function CustomerLoginPage() {
  const router = useRouter();
  const toast = useToast();

  const [mode, setMode] = useState<LoginMode>("phone_otp");
  const [step, setStep] = useState<"input" | "verify">("input");

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [needsName, setNeedsName] = useState(false);
  const [needsPhone, setNeedsPhone] = useState(false);
  const [needsEmail, setNeedsEmail] = useState(false);
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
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

  const switchMode = (next: LoginMode) => {
    setMode(next);
    setStep("input");
    setCode("");
    setDevCodeHint(null);
    setErrorMsg(null);
    confirmationRef.current = null;
  };

  const requestOtp = async () => {
    const channel = mode === "phone_otp" ? "phone" : "email";
    setErrorMsg(null);

    if (channel === "phone") {
      const cleanTen = phone.replace(/\D/g, "").slice(-10);
      if (cleanTen.length < 10) {
        const m = "Please enter a valid 10-digit mobile number.";
        setErrorMsg(m);
        toast(m);
        return;
      }

      setLoading(true);
      setDevCodeHint(null);
      try {
        // 1. Pre-check account status in Happigo DB
        const checkRes = await fetch("/api/auth/firebase-phone?action=check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: cleanTen, purpose: "login" }),
        });
        const checkData = await checkRes.json();
        if (!checkRes.ok) {
          throw new Error(checkData.error?.message || "Could not check mobile number.");
        }
        const payload = checkData.data ?? checkData;
        setNeedsName(Boolean(payload.isNewUser || payload.needsName));
        setNeedsEmail(Boolean(payload.isNewUser || payload.needsEmail));
        setNeedsPhone(false);

        // 2. Send REAL SMS via Firebase Phone Auth (never a voice call)
        if (!isFirebasePhoneConfigured()) {
          throw new Error("Mobile SMS OTP is not configured yet. Please use Email OTP.");
        }
        const confirmation = await sendFirebasePhoneOtp(cleanTen, "firebase-recaptcha-container");
        confirmationRef.current = confirmation;

        setStep("verify");
        setCooldown(30);
        toast(`6-digit SMS OTP sent to +91 ${cleanTen}`);
      } catch (err: any) {
        const m = err?.code?.startsWith?.("auth/")
          ? friendlyFirebasePhoneError(err)
          : err?.message || "Could not send SMS OTP.";
        setErrorMsg(m);
        toast(m);
      } finally {
        setLoading(false);
      }
      return;
    }

    // Email OTP flow (Resend)
    if (!email.includes("@")) {
      const m = "Please enter a valid email address.";
      setErrorMsg(m);
      toast(m);
      return;
    }

    setLoading(true);
    setDevCodeHint(null);
    try {
      const res = await fetch("/api/auth/otp?action=request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: "email", email: email.trim(), purpose: "login" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.message || "Could not send verification code");
      }
      const payload = data.data ?? data;
      setNeedsName(Boolean(payload.isNewUser || payload.needsName));
      setNeedsPhone(Boolean(payload.isNewUser || payload.needsPhone));
      setNeedsEmail(false);
      if (payload.devCode) {
        setDevCodeHint(String(payload.devCode));
      }
      setStep("verify");
      setCooldown(30);
      toast(`6-digit OTP sent to ${email.trim()}`);
    } catch (err: any) {
      const m = err.message || "Could not send OTP";
      setErrorMsg(m);
      toast(m);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestOtp();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (needsName && name.trim().length < 2) {
      const m = "Please enter your full name to continue.";
      setErrorMsg(m);
      toast(m);
      return;
    }

    setLoading(true);
    try {
      if (mode === "phone_otp") {
        if (!confirmationRef.current) {
          throw new Error("SMS verification session expired. Please request a fresh OTP.");
        }
        const cred = await confirmationRef.current.confirm(code.trim());
        const idToken = await cred.user.getIdToken();

        const res = await fetch("/api/auth/firebase-phone?action=verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idToken,
            purpose: "login",
            name: name.trim(),
            email: email.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error?.message || data.message || "Could not verify mobile login.");
        }
        const payload = data.data ?? data;
        toast(`Welcome, ${payload.name || "to Happigo"}!`);
        router.push("/account");
        router.refresh();
        return;
      }

      // Email OTP verify
      const res = await fetch("/api/auth/otp?action=verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "email",
          email: email.trim(),
          ...(phone.trim() ? { phone: phone.trim() } : {}),
          code: code.trim(),
          purpose: "login",
          ...(name.trim() ? { name: name.trim() } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.message || "Invalid or expired OTP");
      }
      const payload = data.data ?? data;
      toast(`Welcome, ${payload.name || "to Happigo"}!`);
      router.push("/account");
      router.refresh();
    } catch (err: any) {
      const m = err?.code?.startsWith?.("auth/")
        ? friendlyFirebasePhoneError(err)
        : err?.message || "Verification failed";
      setErrorMsg(m);
      toast(m);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember, portal: "customer" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.message || "Invalid email or password");
      }
      const user = data.data ?? data;
      toast(`Welcome back, ${user.name || ""}!`);
      router.push("/account");
      router.refresh();
    } catch (err: any) {
      const m = err.message || "Login failed";
      setErrorMsg(m);
      toast(m);
    } finally {
      setLoading(false);
    }
  };

  const isPhoneMode = mode === "phone_otp";
  const cleanTenDigit = phone.replace(/\D/g, "").slice(-10);

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-zinc-200 bg-white p-7 sm:p-9 shadow-sm">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#222222] tracking-tight">
            Get Started with Happigo
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            Verify with your Mobile Number (SMS) or Email — your choice
          </p>
        </div>

        <div className="mt-6">
          <GoogleSignInButton label="Continue with Google" />

          <div className="relative my-5 text-center text-xs">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-200" />
            </div>
            <span className="relative bg-white px-3 text-zinc-400 font-medium uppercase tracking-wider text-[10px]">
              OR
            </span>
          </div>

          {/* 3-Way Choice: Mobile OTP | Email OTP | Password */}
          <div className="grid grid-cols-3 rounded-lg bg-zinc-100 p-1 text-xs font-semibold mb-5">
            <button
              type="button"
              onClick={() => switchMode("phone_otp")}
              className={`rounded-md py-2 transition cursor-pointer ${
                mode === "phone_otp"
                  ? "bg-white text-[#FF6A00] shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Mobile OTP
            </button>
            <button
              type="button"
              onClick={() => switchMode("email_otp")}
              className={`rounded-md py-2 transition cursor-pointer ${
                mode === "email_otp"
                  ? "bg-white text-[#FF6A00] shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Email OTP
            </button>
            <button
              type="button"
              onClick={() => switchMode("password")}
              className={`rounded-md py-2 transition cursor-pointer ${
                mode === "password"
                  ? "bg-white text-[#FF6A00] shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Password
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 space-y-2">
              <p className="font-medium">{errorMsg}</p>
              {mode === "phone_otp" && (
                <button
                  type="button"
                  onClick={() => switchMode("email_otp")}
                  className="font-bold text-[#FF6A00] hover:underline cursor-pointer"
                >
                  Switch to Email OTP instead &rarr;
                </button>
              )}
            </div>
          )}
        </div>

        {mode === "phone_otp" || mode === "email_otp" ? (
          step === "input" ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              {isPhoneMode ? (
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                    <Smartphone className="h-3.5 w-3.5 text-zinc-400" />
                    Mobile Number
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
                  <p className="mt-1.5 text-[11px] text-zinc-400">
                    We&apos;ll send a 6-digit SMS code to your mobile number.
                  </p>
                </div>
              ) : (
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                    <Mail className="h-3.5 w-3.5 text-zinc-400" />
                    Email Address
                  </label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5"
                    required
                    autoComplete="email"
                  />
                  <p className="mt-1.5 text-[11px] text-zinc-400">
                    We&apos;ll send a 6-digit verification code to your inbox.
                  </p>
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[#FF6A00] hover:bg-[#E65100] text-white font-bold py-3"
              >
                {loading
                  ? "Sending 6-digit OTP..."
                  : isPhoneMode
                    ? "Send Mobile SMS OTP"
                    : "Continue with Email OTP"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex items-center justify-between rounded-lg bg-orange-50/70 border border-orange-200/80 px-3 py-2 text-xs">
                <span className="text-zinc-700 truncate">
                  {isPhoneMode ? (
                    <>
                      SMS OTP sent to <strong>+91 {cleanTenDigit}</strong>
                    </>
                  ) : (
                    <>
                      OTP sent to <strong>{email}</strong>
                    </>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setStep("input");
                    setErrorMsg(null);
                  }}
                  className="inline-flex items-center gap-1 font-bold text-[#FF6A00] hover:underline shrink-0 ml-2 cursor-pointer"
                >
                  <ArrowLeft className="h-3 w-3" /> Change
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
                    Enter 6-Digit {isPhoneMode ? "SMS" : "Email"} OTP
                  </label>
                  <button
                    type="button"
                    disabled={loading || cooldown > 0}
                    onClick={requestOtp}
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
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="mt-1.5 text-center tracking-[0.35em] font-bold text-base"
                  required
                  autoComplete="one-time-code"
                />
              </div>

              {needsName && (
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                    <User className="h-3.5 w-3.5 text-zinc-400" />
                    Your Full Name
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. Pavan Kumar"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5"
                    required
                  />
                </div>
              )}

              {needsPhone && (
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                    <Phone className="h-3.5 w-3.5 text-zinc-400" />
                    Mobile Number (for WhatsApp booking pass)
                  </label>
                  <Input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
              )}

              {needsEmail && (
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                    <Mail className="h-3.5 w-3.5 text-zinc-400" />
                    Email Address <span className="font-normal text-zinc-400">(optional, for receipts)</span>
                  </label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
              )}

              <Button
                type="submit"
                disabled={loading || code.length !== 6}
                className="w-full bg-[#FF6A00] hover:bg-[#E65100] text-white font-bold py-3"
              >
                {loading ? "Verifying..." : "Verify & Continue"}
              </Button>
            </form>
          )
        ) : (
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                <Mail className="h-3.5 w-3.5 text-zinc-400" />
                Email Address
              </label>
              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                  <Lock className="h-3.5 w-3.5 text-zinc-400" />
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => switchMode("phone_otp")}
                  className="text-xs text-[#FF6A00] hover:underline cursor-pointer"
                >
                  Sign in via OTP
                </button>
              </div>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5"
                required
                autoComplete="current-password"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="remember"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded accent-[#FF6A00]"
              />
              <label htmlFor="remember" className="text-xs text-zinc-600 cursor-pointer">
                Keep me signed in
              </label>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#FF6A00] hover:bg-[#E65100] text-white font-bold py-3 mt-2"
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        )}

        <div className="mt-6 border-t border-zinc-100 pt-5 text-center text-xs text-zinc-500">
          <span>New to Happigo? </span>
          <Link href="/register" className="font-bold text-[#FF6A00] hover:underline">
            Create an account
          </Link>
        </div>

        {/* Invisible Firebase reCAPTCHA mount point */}
        <div id="firebase-recaptcha-container" />
      </div>
    </div>
  );
}
