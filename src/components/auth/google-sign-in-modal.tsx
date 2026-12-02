"use client";

import { useState } from "react";
import { GoogleIcon } from "@/components/auth/google-icon";

export { GoogleIcon };

export function GoogleSignInButton({
  label = "Continue with Google",
  className,
  returnTo,
}: {
  label?: string;
  className?: string;
  returnTo?: string;
}) {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = () => {
    setLoading(true);
    const destination = returnTo || (typeof window !== "undefined" ? window.location.pathname : "/account");
    window.location.href = `/api/auth/google?returnTo=${encodeURIComponent(destination)}`;
  };

  return (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={loading}
      className={`flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-3 px-4 text-sm font-bold text-slate-800 shadow-xs hover:border-slate-300 hover:bg-slate-50 active:scale-[0.99] disabled:opacity-60 transition cursor-pointer ${className || ""}`}
    >
      {loading ? (
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-[#4285F4]" />
      ) : (
        <GoogleIcon className="h-5 w-5 shrink-0" />
      )}
      <span>{loading ? "Connecting to Google..." : label}</span>
    </button>
  );
}
