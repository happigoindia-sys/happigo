"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { Check, X } from "lucide-react";

export function AdminVenueActions({ venueId, venueName }: { venueId: string; venueName: string }) {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const handleDecision = async (status: "APPROVED" | "REJECTED") => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          venueId,
          status,
          reason: status === "REJECTED" ? "Did not meet verification criteria." : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || data.error?.message || "Action failed");
      }
      toast(`${venueName} has been ${status === "APPROVED" ? "approved & verified" : "rejected"}.`);
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Failed to update venue status");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        disabled={loading}
        onClick={() => handleDecision("APPROVED")}
        className="h-8 gap-1 bg-emerald-700 px-3 text-xs hover:bg-emerald-800"
      >
        <Check className="h-3.5 w-3.5" /> Approve
      </Button>
      <Button
        type="button"
        variant="ghost"
        disabled={loading}
        onClick={() => handleDecision("REJECTED")}
        className="h-8 gap-1 px-3 text-xs text-red-600 hover:bg-red-50"
      >
        <X className="h-3.5 w-3.5" /> Reject
      </Button>
    </div>
  );
}
