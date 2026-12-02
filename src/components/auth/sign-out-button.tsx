"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function SignOutButton({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { Accept: "application/json" },
      });
      router.push("/");
      router.refresh();
    } catch {
      window.location.href = "/";
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={loading}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white hover:border-red-200 hover:bg-red-50 hover:text-red-600 px-3.5 py-2 text-xs font-semibold text-zinc-700 transition cursor-pointer disabled:opacity-60 ${className}`}
    >
      <LogOut className="h-3.5 w-3.5" />
      <span>{loading ? "Signing out..." : "Sign out"}</span>
    </button>
  );
}
