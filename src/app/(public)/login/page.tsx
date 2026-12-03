"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { Lock, Mail, User, Phone, KeyRound, ArrowLeft } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-modal";

export default function CustomerLoginPage() {
  const router = useRouter();
  const toast = useToast();

  const [mode, setMode] = useState<"otp" | "password">("otp");
  const [step, setStep] = useState<"email" | "verify">("email");

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [needsName, setNeedsName] = useState(false);
  const [needsPhone, setNeedsPhone] = useState(false);
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);

  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setDevCodeHint(null);
    try {
      const res = await fetch("/api/auth/otp?action=request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, purpose: "login" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.message || "Could not send verification code");
      }
      const payload = data.data ?? data;
      setNeedsName(Boolean(payload.isNewUser || payload.needsName));
      setNeedsPhone(Boolean(payload.isNewUser || payload.needsPhone));
      if (payload.devCode) {
        setDevCodeHint(String(payload.devCode));
      }
      setStep("verify");
      toast(`6-digit OTP sent to ${email}`);
    } catch (err: any) {
      toast(err.message || "Could not send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (needsName && name.trim().length < 2) {
      toast("Please enter your full name to continue.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp?action=verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          code: code.trim(),
          purpose: "login",
          ...(name.trim() ? { name: name.trim() } : {}),
          ...(phone.trim() ? { phone: phone.trim() } : {}),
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
      toast(err.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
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
      toast(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-zinc-200 bg-white p-7 sm:p-9 shadow-sm">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#222222] tracking-tight">
            Get Started with Happigo
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            Book private 4K theatres, rooftops &amp; celebration spaces in Vijayawada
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

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 rounded-lg bg-zinc-100 p-1 text-xs font-semibold mb-5">
            <button
              type="button"
              onClick={() => {
                setMode("otp");
                setStep("email");
              }}
              className={`rounded-md py-2 transition cursor-pointer ${
                mode === "otp" ? "bg-white text-[#FF6A00] shadow-xs" : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Email OTP
            </button>
            <button
              type="button"
              onClick={() => setMode("password")}
              className={`rounded-md py-2 transition cursor-pointer ${
                mode === "password" ? "bg-white text-[#FF6A00] shadow-xs" : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Password
            </button>
          </div>
        </div>

        {mode === "otp" ? (
          step === "email" ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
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

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[#FF6A00] hover:bg-[#E65100] text-white font-bold py-3"
              >
                {loading ? "Sending 6-digit OTP..." : "Continue with Email OTP"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex items-center justify-between rounded-lg bg-orange-50/70 border border-orange-200/80 px-3 py-2 text-xs">
                <span className="text-zinc-700 truncate">
                  OTP sent to <strong>{email}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setStep("email")}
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
                <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                  <KeyRound className="h-3.5 w-3.5 text-[#FF6A00]" />
                  Enter 6-Digit Verification OTP
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="mt-1.5 text-center tracking-[0.35em] font-bold text-base"
                  required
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
                    required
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
                  onClick={() => {
                    setMode("otp");
                    setStep("email");
                  }}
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
      </div>
    </div>
  );
}
