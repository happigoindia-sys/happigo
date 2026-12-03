"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Mail,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Send,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button";

interface AdminPasswordSetupProps {
  email: string;
  name: string;
  forced?: boolean;
  onSuccess?: () => void;
}

export function AdminPasswordSetup({
  email,
  name,
  forced = true,
  onSuccess,
}: AdminPasswordSetupProps) {
  const router = useRouter();
  const toast = useToast();

  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const hasMinLen = newPassword.length >= 10;
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasDigit = /[0-9]/.test(newPassword);
  const matches = newPassword.length > 0 && newPassword === confirmPassword;
  const isStrong = hasMinLen && hasUpper && hasLower && hasDigit;

  const handleRequestOtp = async () => {
    setSendingOtp(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const res = await fetch("/api/admin/security/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "REQUEST_OTP" }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        const msg = data.error?.message || data.message || "Failed to send OTP.";
        setErrorMsg(msg);
        toast(msg);
        return;
      }
      setOtpSent(true);
      setCooldown(45);
      const devHint = data.devCode ? ` (Dev OTP: ${data.devCode})` : "";
      const okMsg = `6-digit OTP sent to ${email}. Check your inbox or spam folder.${devHint}`;
      setInfoMsg(okMsg);
      toast(`OTP sent to ${email}`);
    } catch (err: any) {
      const msg = err?.message || "Could not send OTP. Please try again.";
      setErrorMsg(msg);
      toast(msg);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!/^\d{6}$/.test(code.trim())) {
      setErrorMsg("Please enter the 6-digit OTP sent to your email.");
      return;
    }
    if (!isStrong) {
      setErrorMsg("Password must be at least 10 characters with uppercase, lowercase, and a number.");
      return;
    }
    if (!matches) {
      setErrorMsg("New password and confirm password do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/security/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CONFIRM_CHANGE",
          code: code.trim(),
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        const msg = data.error?.message || data.message || "Could not update password.";
        setErrorMsg(msg);
        toast(msg);
        return;
      }

      toast("Admin password verified & updated!");
      if (onSuccess) {
        onSuccess();
      }
      router.refresh();
    } catch (err: any) {
      const msg = err?.message || "Something went wrong. Please try again.";
      setErrorMsg(msg);
      toast(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={forced ? "mx-auto max-w-lg py-6 sm:py-10" : "w-full"}>
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-orange-50 border border-orange-200/80 px-3 py-1 text-[11px] font-bold text-[#FF6A00]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{forced ? "First-Time Security Setup" : "Admin Password Security"}</span>
          </div>
          <h1 className="mt-3 text-xl sm:text-2xl font-bold text-[#222222] tracking-tight">
            {forced ? "Verify Email OTP & Set Your Password" : "Change Admin Password"}
          </h1>
          <p className="mt-1.5 text-xs text-zinc-500 leading-relaxed">
            {forced
              ? `Welcome, ${name}. Before unlocking the Happigo Command Center, verify your email with a 6-digit OTP and replace the temporary password with your own.`
              : `Verify a 6-digit OTP sent to your admin email to set a new password.`}
          </p>
        </div>

        {/* Locked Admin Email + Send OTP Step */}
        <div className="mt-6 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Official Admin Email
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-[#222222] truncate">
                <Mail className="h-4 w-4 text-[#FF6A00] shrink-0" />
                <span className="truncate">{email}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={handleRequestOtp}
              disabled={sendingOtp || cooldown > 0}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#FF6A00] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#e55f00] disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              {sendingOtp
                ? "Sending..."
                : cooldown > 0
                  ? `Resend in ${cooldown}s`
                  : otpSent
                    ? "Resend OTP"
                    : "Send 6-Digit OTP"}
            </button>
          </div>
        </div>

        {infoMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
            <span>{infoMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
              <KeyRound className="h-3.5 w-3.5 text-zinc-400" />
              6-Digit Email OTP
            </label>
            <Input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter 6-digit code from email"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="mt-1.5 text-center text-base font-bold tracking-[0.35em]"
              required
              autoComplete="one-time-code"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
              <Lock className="h-3.5 w-3.5 text-zinc-400" />
              New Admin Password
            </label>
            <div className="relative mt-1.5">
              <Input
                type={showNew ? "text" : "password"}
                placeholder="Create a strong private password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="pr-10"
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowNew((p) => !p)}
                aria-label={showNew ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
              <RuleItem ok={hasMinLen} label="At least 10 characters" />
              <RuleItem ok={hasUpper} label="One uppercase (A–Z)" />
              <RuleItem ok={hasLower} label="One lowercase (a–z)" />
              <RuleItem ok={hasDigit} label="One number (0–9)" />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
              <Lock className="h-3.5 w-3.5 text-zinc-400" />
              Confirm New Password
            </label>
            <div className="relative mt-1.5">
              <Input
                type={showConfirm ? "text" : "password"}
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pr-10"
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((p) => !p)}
                aria-label={showConfirm ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {confirmPassword.length > 0 && !matches && (
              <p className="mt-1 text-[11px] font-medium text-red-600">
                Passwords do not match yet.
              </p>
            )}
          </div>

          <div className="pt-2 flex justify-center">
            <LiquidMetalButton
              type="submit"
              disabled={submitting}
              size="lg"
              label={submitting ? "Verifying & Saving..." : "Verify OTP & Set Password"}
            />
          </div>
        </form>
      </div>
    </div>
  );
}

function RuleItem({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1 ${ok ? "text-emerald-600 font-medium" : "text-zinc-400"}`}>
      <CheckCircle2 className={`h-3 w-3 ${ok ? "text-emerald-600" : "text-zinc-300"}`} />
      {label}
    </span>
  );
}

export function AdminSecurityButton({ email, name }: { email: string; name: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:border-orange-300 hover:text-[#FF6A00] transition cursor-pointer"
      >
        <KeyRound className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Password</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close security modal"
              className="absolute right-4 top-4 z-10 rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <AdminPasswordSetup
              email={email}
              name={name}
              forced={false}
              onSuccess={() => setOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
