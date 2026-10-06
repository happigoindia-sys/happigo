"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input, Select } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

export default function SignupPage() {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"CUSTOMER" | "VENUE_OWNER">("CUSTOMER");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 10) {
      toast("Password must be at least 10 characters long.");
      return;
    }
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      toast("Password must include uppercase, lowercase, and a number.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password, role }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || data.error?.message || "Registration failed");
      }
      toast("Account created successfully!");
      if (role === "VENUE_OWNER") {
        router.push("/owner/onboarding");
      } else {
        router.push("/venues/vijayawada");
      }
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-line bg-surface p-8 shadow-sm">
        <div className="text-center">
          <p className="text-xs uppercase tracking-widest text-accent font-semibold">Join Party Venue</p>
          <h1 className="mt-2 text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-sm text-muted">
            Book celebration spaces or list your venue in Vijayawada
          </p>
        </div>

        <form onSubmit={handleSignup} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-medium text-stone-700">Account Type</label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("CUSTOMER")}
                className={`rounded-xl border py-2.5 text-xs font-medium transition ${
                  role === "CUSTOMER"
                    ? "border-accent bg-accent-soft text-accent font-semibold"
                    : "border-line bg-surface text-stone-600 hover:bg-stone-50"
                }`}
              >
                Party Planner / Customer
              </button>
              <button
                type="button"
                onClick={() => setRole("VENUE_OWNER")}
                className={`rounded-xl border py-2.5 text-xs font-medium transition ${
                  role === "VENUE_OWNER"
                    ? "border-accent bg-accent-soft text-accent font-semibold"
                    : "border-line bg-surface text-stone-600 hover:bg-stone-50"
                }`}
              >
                Venue Owner / Partner
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-stone-700">Full Name</label>
            <Input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              required
              className="mt-1"
            />
          </div>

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
            <label className="text-xs font-medium text-stone-700">Mobile Phone</label>
            <Input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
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
              placeholder="Min 10 characters (Upper, Lower, Number)"
              required
              className="mt-1"
            />
            <p className="mt-1 text-[11px] text-muted">
              Must be at least 10 chars with uppercase, lowercase, and a number.
            </p>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Creating Account..." : "Create Account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-accent hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
