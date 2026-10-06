"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { Sparkles, ArrowRight, ShieldCheck } from "lucide-react";

export default function LoginPage() {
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
        body: JSON.stringify({ email, password, remember }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || data.error?.message || "Invalid email or password");
      }
      toast(`Welcome back, ${data.name || "User"}!`);
      if (data.role === "PLATFORM_ADMIN") {
        router.push("/admin");
      } else if (data.role === "VENUE_OWNER" || data.role === "VENUE_STAFF") {
        router.push("/owner");
      } else {
        router.push("/venues/vijayawada");
      }
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const setDemoUser = (role: "customer" | "owner" | "admin") => {
    if (role === "customer") {
      setEmail("customer@demo.partyvenue.in");
      setPassword("DemoCustomer!234");
    } else if (role === "owner") {
      setEmail("owner@demo.partyvenue.in");
      setPassword("DemoOwner!234");
    } else {
      setEmail("admin@demo.partyvenue.in");
      setPassword("DemoAdmin!234");
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-line bg-surface p-8 shadow-sm">
        <div className="text-center">
          <p className="text-xs uppercase tracking-widest text-accent font-semibold">Vijayawada</p>
          <h1 className="mt-2 text-2xl font-bold">Welcome back</h1>
          <p className="mt-1 text-sm text-muted">Log in to manage your bookings and venues</p>
        </div>

        {/* Demo Logins Shortcut */}
        <div className="mt-6 rounded-2xl bg-stone-50 p-3 text-xs">
          <p className="font-semibold text-ink flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-accent" /> Demo Quick-fill:
          </p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => setDemoUser("customer")}
              className="flex-1 rounded-lg border border-line bg-white py-1.5 text-stone-700 hover:border-accent"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => setDemoUser("owner")}
              className="flex-1 rounded-lg border border-line bg-white py-1.5 text-stone-700 hover:border-accent"
            >
              Owner
            </button>
            <button
              type="button"
              onClick={() => setDemoUser("admin")}
              className="flex-1 rounded-lg border border-line bg-white py-1.5 text-stone-700 hover:border-accent"
            >
              Admin
            </button>
          </div>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-medium text-stone-700">Email Address</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-stone-700">Password</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="mt-1"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-muted">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded accent-accent"
              />
              <span>Remember me</span>
            </label>
            <a href="#" className="hover:text-accent">Forgot password?</a>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Logging in..." : "Log In"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          Don't have an account?{" "}
          <Link href="/signup" className="font-semibold text-accent hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
