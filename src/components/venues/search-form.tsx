"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Input, Select } from "@/components/ui/primitives";

export function SearchForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [occasion, setOccasion] = useState("birthday");
  const [guests, setGuests] = useState("10");
  const [date, setDate] = useState("");
  const [budget, setBudget] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams({
      city: "vijayawada",
      occasion,
      guests,
    });
    if (date) p.set("date", date);
    if (budget) p.set("budget", budget);
    router.push(`/venues/vijayawada?${p.toString()}`);
  }

  return (
    <form
      onSubmit={submit}
      className={
        compact
          ? "grid gap-3 md:grid-cols-5"
          : "grid gap-3 rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow)] md:grid-cols-5 md:p-5"
      }
    >
      <label className="text-xs text-muted">
        Occasion
        <Select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
          <option value="birthday">Birthday</option>
          <option value="private-theatre">Private theatre</option>
          <option value="anniversary">Anniversary</option>
          <option value="celebration">Celebration</option>
        </Select>
      </label>
      <label className="text-xs text-muted">
        Guests
        <Input type="number" min={1} value={guests} onChange={(e) => setGuests(e.target.value)} />
      </label>
      <label className="text-xs text-muted">
        Date
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <label className="text-xs text-muted">
        Budget (₹)
        <Input type="number" min={0} placeholder="Any" value={budget} onChange={(e) => setBudget(e.target.value)} />
      </label>
      <div className="flex items-end">
        <Button type="submit" className="w-full">
          Find venues
        </Button>
      </div>
    </form>
  );
}
