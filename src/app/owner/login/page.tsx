"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { Building2, Lock, Mail, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-logo";

export default function OwnerLoginPage() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember, portal: "owner" }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || data.error?.message || "Invalid owner credentials");
      }
      toast(`Welcome, Partner ${data.name || ""}!`);
      router.push("/owner");
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Partner login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center">
          <BrandMark size={48} />
        </div>
        <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Venue Partner Portal
        </h1>
        <p className="mt-2 text-xs text-slate-400">
          Sign in to manage your spaces, slots, calendar, and payouts
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-8 shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-2 rounded-xl bg-slate-900/80 p-3 text-xs text-slate-400 border border-slate-800 mb-6">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>Dedicated portal for registered Happigo hosts &amp; managers.</span>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                <Mail className="h-3.5 w-3.5 text-slate-500" />
                Partner Email
              </label>
              <Input
                type="email"
                placeholder="partner@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 bg-slate-900/90 border-slate-800 text-white placeholder:text-slate-500 focus:border-rose-500"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                  <Lock className="h-3.5 w-3.5 text-slate-500" />
                  Password
                </label>
              </div>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 bg-slate-900/90 border-slate-800 text-white placeholder:text-slate-500 focus:border-[#FF6A00]"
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
                className="rounded accent-[#FF6A00] bg-slate-800"
              />
              <label htmlFor="remember" className="text-xs text-slate-400 cursor-pointer">
                Keep me signed in
              </label>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full font-bold shadow-lg shadow-[#FF6A00]/30 py-3 mt-2"
            >
              {loading ? "Authenticating..." : "Access Partner Portal"}
            </Button>
          </form>

          <div className="mt-6 border-t border-slate-800/80 pt-4 text-center text-xs text-slate-500">
            <span>Want to list your celebration space? </span>
            <Link href="/owner/onboarding" className="font-bold text-[#FFA726] hover:underline">
              Register Venue
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
