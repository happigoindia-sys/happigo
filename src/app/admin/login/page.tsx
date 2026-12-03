"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button";
import { ShieldCheck, Lock, Mail, Eye, EyeOff, AlertCircle, ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          remember: true,
          portal: "admin",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error?.message || data.message || "Invalid email or password.";
        setErrorMsg(msg);
        toast(msg);
        return;
      }
      const user = data.data ?? data;
      if (user.mustChangePassword) {
        toast("First login detected — verify Email OTP and set your new password.");
      } else {
        toast(`Welcome back, ${user.name || "Happigo Admin"}!`);
      }
      router.push("/admin");
      router.refresh();
    } catch (err: any) {
      const msg = err.message || "Authentication failed. Please try again.";
      setErrorMsg(msg);
      toast(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#222222] flex flex-col">
      {/* Main Website Matching White Header */}
      <header className="w-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Image
              src="/brand/happigo-logo-clean.png"
              alt="Happigo"
              width={136}
              height={33}
              style={{ width: "auto" }}
              className="h-8 sm:h-9 object-contain"
              priority
            />
            <span className="rounded bg-orange-100 border border-orange-200 px-2.5 py-0.5 text-[11px] font-bold text-[#FF6A00] uppercase tracking-wider">
              Admin
            </span>
          </div>

          <a
            href="https://happigo.in"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-[#FF6A00] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Happigo.in</span>
          </a>
        </div>
      </header>

      {/* Centered Clean Light Card matching main website */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-7 sm:p-9 shadow-sm">
          <div className="text-center">
            <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-orange-50 border border-orange-200/80 px-3 py-1 text-[11px] font-bold text-[#FF6A00]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Platform Administration</span>
            </div>
            <h1 className="mt-3 text-2xl font-bold text-[#222222] tracking-tight">
              Sign in to Happigo Admin
            </h1>
            <p className="mt-1 text-xs text-zinc-500">
              Manage Vijayawada venues, banner promotions, bookings &amp; operations
            </p>
          </div>

          {errorMsg && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                <Mail className="h-3.5 w-3.5 text-zinc-400" />
                Admin Email
              </label>
              <Input
                type="email"
                placeholder="happigo.india@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                <Lock className="h-3.5 w-3.5 text-zinc-400" />
                Password
              </label>
              <div className="relative mt-1.5">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* User's Liquid Metal Shader Button as primary CTA */}
            <div className="pt-3 flex justify-center">
              <LiquidMetalButton
                type="submit"
                disabled={loading}
                size="lg"
                label={loading ? "Signing in..." : "Sign In to Admin"}
              />
            </div>
          </form>

          <div className="mt-6 border-t border-zinc-100 pt-4 text-center text-[11px] text-zinc-400">
            Happigo Operations · Need help?{" "}
            <a
              href="mailto:happigo.india@gmail.com"
              className="font-semibold text-[#FF6A00] hover:underline"
            >
              happigo.india@gmail.com
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
