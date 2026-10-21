"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Calendar, Users, Sparkles, IndianRupee, Search } from "lucide-react";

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
          ? "grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
          : "grid gap-3 rounded-2xl bg-white p-3 shadow-lg shadow-slate-900/5 sm:grid-cols-2 lg:grid-cols-5 border border-slate-200/90"
      }
    >
      {/* Occasion */}
      <div className="flex flex-col justify-center rounded-xl bg-slate-50/80 px-3.5 py-2 border border-slate-100 hover:border-slate-300 transition focus-within:border-rose-500 focus-within:bg-white">
        <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          <Sparkles className="h-3 w-3 text-rose-600" />
          Celebration
        </span>
        <select
          value={occasion}
          onChange={(e) => setOccasion(e.target.value)}
          className="mt-0.5 w-full bg-transparent text-xs sm:text-sm font-semibold text-slate-900 outline-none cursor-pointer"
        >
          <option value="birthday">Birthday Party</option>
          <option value="private-theatre">Private Mini Theatre</option>
          <option value="anniversary">Anniversary / Couple</option>
          <option value="celebration">Family Gathering / Reception</option>
          <option value="party-hall">Banquet & Party Hall</option>
        </select>
      </div>

      {/* Guests */}
      <div className="flex flex-col justify-center rounded-xl bg-slate-50/80 px-3.5 py-2 border border-slate-100 hover:border-slate-300 transition focus-within:border-rose-500 focus-within:bg-white">
        <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          <Users className="h-3 w-3 text-rose-600" />
          Guest Count
        </span>
        <select
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          className="mt-0.5 w-full bg-transparent text-xs sm:text-sm font-semibold text-slate-900 outline-none cursor-pointer"
        >
          <option value="4">2 - 4 Guests (Intimate)</option>
          <option value="10">5 - 12 Guests (Friends/Bday)</option>
          <option value="20">15 - 25 Guests (Group Party)</option>
          <option value="50">30 - 80 Guests (Banquet Hall)</option>
        </select>
      </div>

      {/* Date */}
      <div className="flex flex-col justify-center rounded-xl bg-slate-50/80 px-3.5 py-2 border border-slate-100 hover:border-slate-300 transition focus-within:border-rose-500 focus-within:bg-white">
        <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          <Calendar className="h-3 w-3 text-rose-600" />
          Date
        </span>
        <input
          type="date"
          value={date}
          min={new Date().toISOString().split("T")[0]}
          onChange={(e) => setDate(e.target.value)}
          className="mt-0.5 w-full bg-transparent text-xs sm:text-sm font-semibold text-slate-900 outline-none cursor-pointer"
        />
      </div>

      {/* Budget */}
      <div className="flex flex-col justify-center rounded-xl bg-slate-50/80 px-3.5 py-2 border border-slate-100 hover:border-slate-300 transition focus-within:border-rose-500 focus-within:bg-white">
        <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          <IndianRupee className="h-3 w-3 text-rose-600" />
          Max Budget
        </span>
        <select
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          className="mt-0.5 w-full bg-transparent text-xs sm:text-sm font-semibold text-slate-900 outline-none cursor-pointer"
        >
          <option value="">Any Budget</option>
          <option value="350000">Under ₹3,500</option>
          <option value="500000">Under ₹5,000</option>
          <option value="800000">Under ₹8,000</option>
          <option value="1500000">Above ₹8,000</option>
        </select>
      </div>

      {/* Submit Button (BookMyShow / District Red-Rose Gradient) */}
      <div className="flex items-center">
        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 via-rose-500 to-red-600 px-6 font-bold text-white shadow-md shadow-rose-600/30 hover:brightness-105 active:scale-95 transition cursor-pointer"
        >
          <Search className="h-4 w-4" />
          <span>Find Venues</span>
        </button>
      </div>
    </form>
  );
}
