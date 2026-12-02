"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Pause, Play } from "lucide-react";

export function AdminPromotionActions({
  promotionId,
  status,
  venueName,
}: {
  promotionId: string;
  status: string;
  venueName: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const runAction = async (action: "APPROVE" | "REJECT" | "PAUSE" | "RESUME") => {
    let reason: string | undefined;
    if (action === "REJECT") {
      const input = window.prompt(
        `Reason for rejecting ${venueName}'s promotion (optional):`,
        "Payment reference could not be verified / image quality needs improvement."
      );
      if (input === null) return;
      reason = input;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/promotions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promotionId, action, reason }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data?.error?.message || "Failed to update promotion.");
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 shrink-0">
      {(status === "PENDING_APPROVAL" || status === "PENDING_PAYMENT") && (
        <>
          <button
            type="button"
            disabled={loading}
            onClick={() => runAction("APPROVE")}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-3 py-1.5 text-xs font-bold text-white transition cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Approve &amp; Go Live</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => runAction("REJECT")}
            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 disabled:opacity-50 px-3 py-1.5 text-xs font-bold text-red-700 transition cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Reject</span>
          </button>
        </>
      )}

      {status === "APPROVED" && (
        <button
          type="button"
          disabled={loading}
          onClick={() => runAction("PAUSE")}
          className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 disabled:opacity-50 px-3 py-1.5 text-xs font-bold text-amber-800 transition cursor-pointer"
        >
          <Pause className="h-3.5 w-3.5" />
          <span>Pause</span>
        </button>
      )}

      {status === "PAUSED" && (
        <button
          type="button"
          disabled={loading}
          onClick={() => runAction("RESUME")}
          className="inline-flex items-center gap-1 rounded-lg bg-[#FF6A00] hover:bg-[#E65100] disabled:opacity-50 px-3 py-1.5 text-xs font-bold text-white transition cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" />
          <span>Resume Live</span>
        </button>
      )}
    </div>
  );
}
