"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { SignOutButton } from "@/components/auth/sign-out-button";
import {
  CheckCircle2,
  Pencil,
  Phone,
  Mail,
  KeyRound,
  ShieldCheck,
  X,
} from "lucide-react";

interface AccountProfileClientProps {
  initialName: string;
  email: string;
  initialPhone: string;
  imageUrl: string | null;
  isVerified: boolean;
  needsSetup: boolean;
}

export function AccountProfileClient({
  initialName,
  email,
  initialPhone,
  imageUrl,
  isVerified,
  needsSetup,
}: AccountProfileClientProps) {
  const router = useRouter();

  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [verified, setVerified] = useState(isVerified);
  const [showSetup, setShowSetup] = useState(needsSetup);
  const [editing, setEditing] = useState(false);

  // OTP state for first-time profile verification
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "H";

  const handleSendVerificationOtp = async () => {
    if (name.trim().length < 2) {
      setFeedback({ type: "err", text: "Please enter your full name first." });
      return;
    }
    if (phone.trim().length < 8) {
      setFeedback({ type: "err", text: "Please enter a valid mobile number for WhatsApp passes." });
      return;
    }

    setBusy(true);
    setFeedback(null);
    setDevCodeHint(null);
    try {
      const res = await fetch("/api/auth/otp?action=request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, purpose: "verify_profile" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || "Failed to send verification OTP.");
      }
      const payload = data.data ?? data;
      if (payload.devCode) setDevCodeHint(String(payload.devCode));
      setOtpSent(true);
      setFeedback({ type: "ok", text: `6-digit OTP sent to ${email}. Enter it below to finish setup.` });
    } catch (err: any) {
      setFeedback({ type: "err", text: err.message || "Could not send OTP." });
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/auth/otp?action=verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          code: otpCode.trim(),
          purpose: "verify_profile",
          name: name.trim(),
          phone: phone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || "Invalid or expired OTP.");
      }
      setVerified(true);
      setShowSetup(false);
      setOtpSent(false);
      setOtpCode("");
      setFeedback({ type: "ok", text: "Profile verified and saved!" });
      router.refresh();
    } catch (err: any) {
      setFeedback({ type: "err", text: err.message || "Verification failed." });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || "Could not update profile.");
      }
      setEditing(false);
      setFeedback({ type: "ok", text: "Profile updated." });
      router.refresh();
    } catch (err: any) {
      setFeedback({ type: "err", text: err.message || "Update failed." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Clean Consumer Profile Header (Zero role labels) */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {imageUrl ? (
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-orange-200">
                <Image src={imageUrl} alt={name} fill sizes="56px" className="object-cover" />
              </div>
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FF6A00] text-lg font-bold text-white">
                {initials}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-[#222222] leading-tight">
                  {name}
                </h1>
                {verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Verified
                  </span>
                )}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-zinc-400" />
                  {email}
                </span>
                {phone ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-zinc-400" />
                    {phone}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSetup(true)}
                    className="text-[#FF6A00] font-semibold hover:underline cursor-pointer"
                  >
                    + Add mobile number
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-center">
            <button
              type="button"
              onClick={() => setEditing((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 px-3.5 py-2 text-xs font-semibold text-zinc-700 transition cursor-pointer"
            >
              {editing ? <X className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
              <span>{editing ? "Cancel" : "Edit Profile"}</span>
            </button>
            <SignOutButton />
          </div>
        </div>

        {/* Inline Edit Profile Form */}
        {editing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-5 pt-5 border-t border-zinc-100 grid gap-3 sm:grid-cols-3 items-end"
          >
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus:border-[#FF6A00] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">Mobile Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus:border-[#FF6A00] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="h-[38px] rounded-lg bg-[#FF6A00] hover:bg-[#E65100] text-white text-xs font-bold px-5 transition cursor-pointer disabled:opacity-60"
            >
              {busy ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}

        {feedback && !showSetup && (
          <p
            className={`mt-3 text-xs font-medium ${
              feedback.type === "ok" ? "text-emerald-700" : "text-red-600"
            }`}
          >
            {feedback.text}
          </p>
        )}
      </div>

      {/* First-Time Onboarding & OTP Verification Card */}
      {showSetup && (
        <div className="rounded-2xl border border-orange-200 bg-orange-50/50 p-6 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF6A00] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h2 className="text-base font-bold text-[#222222]">
                Complete Your First-Time Verification
              </h2>
              <p className="text-xs text-zinc-600 mt-0.5">
                Confirm your name, add your WhatsApp mobile number for instant venue passes, and verify your email with a 6-digit OTP.
              </p>

              <form onSubmit={handleCompleteSetup} className="mt-4 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-[#FF6A00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Mobile Number (WhatsApp) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-[#FF6A00] focus:outline-none"
                    />
                  </div>
                </div>

                {!otpSent ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSendVerificationOtp}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#FF6A00] hover:bg-[#E65100] px-5 py-2.5 text-xs font-bold text-white transition cursor-pointer disabled:opacity-60"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>{busy ? "Sending OTP..." : `Send 6-Digit OTP to ${email}`}</span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    {devCodeHint && (
                      <div className="rounded-lg bg-amber-100/80 border border-amber-300 px-3 py-2 text-xs text-amber-900">
                        Local dev OTP code: <strong className="tracking-widest">{devCodeHint}</strong>
                      </div>
                    )}
                    <div className="flex flex-wrap items-end gap-3">
                      <div className="w-48">
                        <label className="block text-xs font-bold text-zinc-700 mb-1">
                          Enter 6-Digit OTP *
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          required
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          placeholder="123456"
                          className="w-full rounded-lg border border-orange-300 bg-white px-3 py-2 text-center tracking-[0.3em] font-bold text-sm focus:border-[#FF6A00] focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={busy || otpCode.length !== 6}
                        className="h-[38px] rounded-lg bg-[#FF6A00] hover:bg-[#E65100] px-5 text-xs font-bold text-white transition cursor-pointer disabled:opacity-60"
                      >
                        {busy ? "Verifying..." : "Verify & Save Profile"}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleSendVerificationOtp}
                        className="h-[38px] text-xs font-semibold text-[#FF6A00] hover:underline px-2 cursor-pointer"
                      >
                        Resend OTP
                      </button>
                    </div>
                  </div>
                )}

                {feedback && (
                  <p
                    className={`text-xs font-medium ${
                      feedback.type === "ok" ? "text-emerald-700" : "text-red-600"
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
