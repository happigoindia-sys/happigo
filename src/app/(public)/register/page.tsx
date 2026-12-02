"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-modal";
import { Mail, Lock, User, Phone, KeyRound, ArrowLeft } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const toast = useToast();

  const [step, setStep] = useState<"details" | "otp">("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast("Please enter your full name.");
      return;
    }
    if (password.length < 10) {
      toast("Password must be at least 10 characters long.");
      return;
    }

    setLoading(true);
    setDevCodeHint(null);
    try {
      const res = await fetch("/api/auth/otp?action=request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, purpose: "signup" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.message || "Could not send verification OTP.");
      }
      const payload = data.data ?? data;
      if (payload.devCode) setDevCodeHint(String(payload.devCode));
      setStep("otp");
      toast(`6-digit OTP sent to ${email}`);
    } catch (err: any) {
      toast(err.message || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password, otpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.message || "Invalid OTP or registration details.");
      }
      toast(`Welcome to Happigo, ${name}!`);
      router.push("/account");
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Failed to create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-zinc-200 bg-white p-7 sm:p-9 shadow-sm">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#222222] tracking-tight">
            Create your Happigo account
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            Verify your email once to book spaces and receive instant WhatsApp passes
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
              />
            </div>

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

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                <Lock className="h-3.5 w-3.5 text-zinc-400" />
                Password (min 10 characters)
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
              {loading ? "Sending Verification OTP..." : "Send Verification OTP"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleCompleteRegister} className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-orange-50/70 border border-orange-200 px-3 py-2 text-xs">
              <span className="text-zinc-700 truncate">
                Code sent to <strong>{email}</strong>
              </span>
              <button
                type="button"
                onClick={() => setStep("details")}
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
              <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                <KeyRound className="h-3.5 w-3.5 text-[#FF6A00]" />
                Enter 6-Digit Email OTP
              </label>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="mt-1.5 text-center tracking-[0.35em] font-bold text-base"
                required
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
      </div>
    </div>
  );
}
