"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { ShieldAlert, Lock, Mail, Key } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-logo";

export default function AdminLoginPage() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, portal: "admin" }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || data.error?.message || "Invalid administrator credentials");
      }
      toast(`Admin session established: ${data.name || ""}`);
      router.push("/admin");
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Administrative authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center p-2 rounded-2xl bg-slate-900 border border-slate-800">
          <BrandMark size={40} />
        </div>
        <div className="mt-4 flex items-center justify-center gap-1.5 text-xs font-mono font-bold tracking-widest uppercase text-[#FF6A00]">
          <ShieldAlert className="h-4 w-4" />
          <span>Restricted Access</span>
        </div>
        <h1 className="mt-1 text-2xl font-black tracking-tight text-white">
          Platform Administration
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Happigo Central Operations Terminal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="rounded-3xl border border-slate-800/80 bg-slate-950 p-8 shadow-2xl">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-400">
                <Mail className="h-3.5 w-3.5 text-slate-500" />
                ADMIN_IDENTIFIER
              </label>
              <Input
                type="email"
                placeholder="admin@partyvenue.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 bg-slate-900 border-slate-800 text-white placeholder:text-slate-600 focus:border-[#FF6A00] font-mono text-xs"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-400">
                <Lock className="h-3.5 w-3.5 text-slate-500" />
                SECURITY_KEY
              </label>
              <Input
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 bg-slate-900 border-slate-800 text-white placeholder:text-slate-600 focus:border-[#FF6A00] font-mono text-xs"
                required
                autoComplete="current-password"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full font-mono text-xs font-bold tracking-wider uppercase bg-[#FF6A00] hover:bg-[#E65100] text-white shadow-lg shadow-[#FF6A00]/30 py-3 mt-4"
            >
              {loading ? "VERIFYING CREDENTIALS..." : "AUTHENTICATE"}
            </Button>
          </form>

          <div className="mt-6 border-t border-slate-900 pt-4 text-center text-[10px] text-slate-600 font-mono">
            IP Address logged for audit compliance.
          </div>
        </div>
      </div>
    </div>
  );
}
