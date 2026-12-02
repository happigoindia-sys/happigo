"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Calendar,
  Users,
  PartyPopper,
  IndianRupee,
  Search,
  Film,
  Building2,
  CalendarDays,
  Compass,
  ArrowRight,
} from "lucide-react";

export function SearchForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"venues" | "events" | "experiences">("venues");
  const [occasion, setOccasion] = useState("birthday");
  const [guests, setGuests] = useState("10");
  const [date, setDate] = useState("");
  const [budget, setBudget] = useState("");
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    setMinDate(new Date().toISOString().split("T")[0]);
  }, []);

  function handleTabChange(tab: "venues" | "events" | "experiences") {
    setActiveTab(tab);
    if (tab === "venues") {
      setOccasion("birthday");
    } else if (tab === "events") {
      setOccasion("celebration");
    } else if (tab === "experiences") {
      setOccasion("anniversary");
    }
  }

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

  if (compact) {
    return (
      <form
        onSubmit={submit}
        suppressHydrationWarning
        className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5 rounded-2xl bg-white p-2.5 shadow-sm border border-slate-200/80"
      >
        <div className="flex flex-col justify-center rounded-xl bg-slate-50 px-3 py-2 border border-slate-100">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Occasion</span>
          <select
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            suppressHydrationWarning
            className="mt-0.5 w-full bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
          >
            <option value="birthday">Birthday Party</option>
            <option value="private-theatre">Private Mini Theatre</option>
            <option value="anniversary">Anniversary</option>
            <option value="celebration">Family Gathering</option>
            <option value="party-hall">Banquet & Party Hall</option>
          </select>
        </div>

        <div className="flex flex-col justify-center rounded-xl bg-slate-50 px-3 py-2 border border-slate-100">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Guests</span>
          <select
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            suppressHydrationWarning
            className="mt-0.5 w-full bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
          >
            <option value="4">2 - 4 Guests</option>
            <option value="10">5 - 12 Guests</option>
            <option value="20">15 - 25 Guests</option>
            <option value="50">30 - 80 Guests</option>
          </select>
        </div>

        <div className="flex flex-col justify-center rounded-xl bg-slate-50 px-3 py-2 border border-slate-100">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date</span>
          <input
            type="date"
            value={date}
            min={minDate}
            onChange={(e) => setDate(e.target.value)}
            suppressHydrationWarning
            className="mt-0.5 w-full bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
          />
        </div>

        <div className="flex flex-col justify-center rounded-xl bg-slate-50 px-3 py-2 border border-slate-100">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Budget</span>
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            suppressHydrationWarning
            className="mt-0.5 w-full bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
          >
            <option value="">Any Budget</option>
            <option value="3500">Under ₹3,500</option>
            <option value="5000">Under ₹5,000</option>
            <option value="8000">Under ₹8,000</option>
          </select>
        </div>

        <button
          type="submit"
          suppressHydrationWarning
          className="flex h-full min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-[#FF6A00] hover:bg-[#E65100] font-bold text-xs text-white shadow-md shadow-[#FF6A00]/25 hover:brightness-105 active:scale-[0.98] transition cursor-pointer"
        >
          <Search className="h-4 w-4" />
          <span>Update</span>
        </button>
      </form>
    );
  }

  return (
    <div className="w-full">
      {/* Category Sub-brand Selector Tabs with Official Brand Marks in Happigo Colors */}
      <div className="flex flex-wrap items-center justify-start gap-2 mb-3">
        <button
          type="button"
          onClick={() => handleTabChange("venues")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition-all duration-200 cursor-pointer ${
            activeTab === "venues"
              ? "bg-[#FF6A00] text-white shadow-xs"
              : "bg-white text-zinc-600 hover:text-black border border-zinc-200/80"
          }`}
        >
          <Building2 className="h-3 w-3" />
          <span>Theatres &amp; Venues</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("events")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition-all duration-200 cursor-pointer ${
            activeTab === "events"
              ? "bg-[#FF6A00] text-white shadow-xs"
              : "bg-white text-zinc-600 hover:text-black border border-zinc-200/80"
          }`}
        >
          <CalendarDays className="h-3 w-3" />
          <span>Events &amp; Parties</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("experiences")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition-all duration-200 cursor-pointer ${
            activeTab === "experiences"
              ? "bg-[#FF6A00] text-white shadow-xs"
              : "bg-white text-zinc-600 hover:text-black border border-zinc-200/80"
          }`}
        >
          <Compass className="h-3 w-3" />
          <span>Rooftops</span>
        </button>
      </div>

      {/* UGCreate Framer Horizontal Capsule Bar (Clean Light Card) */}
      <form
        onSubmit={submit}
        suppressHydrationWarning
        className="w-full rounded-2xl bg-white p-3 shadow-sm border border-zinc-200/80"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* 1. Occasion */}
          <div className="flex flex-col justify-center rounded-xl bg-zinc-50 px-3 py-2 border border-zinc-100">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Celebration</span>
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              suppressHydrationWarning
              className="mt-0.5 w-full bg-transparent text-xs font-bold text-[#111111] outline-none cursor-pointer truncate"
            >
              <option value="birthday">Birthday Party</option>
              <option value="private-theatre">4K Mini Theatre</option>
              <option value="anniversary">Anniversary</option>
              <option value="celebration">Family Event</option>
              <option value="party-hall">Banquet Hall</option>
            </select>
          </div>

          {/* 2. Date */}
          <div className="flex flex-col justify-center rounded-xl bg-zinc-50 px-3 py-2 border border-zinc-100">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Event Date</span>
            <input
              type="date"
              value={date}
              min={minDate}
              onChange={(e) => setDate(e.target.value)}
              suppressHydrationWarning
              className="mt-0.5 w-full bg-transparent text-xs font-bold text-[#111111] outline-none cursor-pointer"
            />
          </div>

          {/* 3. Guests */}
          <div className="flex flex-col justify-center rounded-xl bg-zinc-50 px-3 py-2 border border-zinc-100">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Guests</span>
            <select
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              suppressHydrationWarning
              className="mt-0.5 w-full bg-transparent text-xs font-bold text-[#111111] outline-none cursor-pointer"
            >
              <option value="4">2 - 4 Guests</option>
              <option value="10">5 - 12 Guests</option>
              <option value="20">15 - 25 Guests</option>
              <option value="50">30 - 80 Guests</option>
            </select>
          </div>

          {/* 4. Locality */}
          <div className="flex flex-col justify-center rounded-xl bg-zinc-50 px-3 py-2 border border-zinc-100">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Area / Hub</span>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              suppressHydrationWarning
              className="mt-0.5 w-full bg-transparent text-xs font-bold text-[#111111] outline-none cursor-pointer"
            >
              <option value="">All Vijayawada</option>
              <option value="benz-circle">Benz Circle</option>
              <option value="moghalrajpuram">Moghalrajpuram</option>
              <option value="governorpet">Governorpet</option>
              <option value="labbipet">Labbipet</option>
              <option value="auto-nagar">Auto Nagar</option>
            </select>
          </div>
        </div>

        {/* Submit Button in Happigo Orange */}
        <button
          type="submit"
          suppressHydrationWarning
          className="mt-2.5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6A00] hover:bg-[#E65100] text-white py-2.5 text-xs font-bold shadow-xs active:scale-[0.99] transition-all cursor-pointer"
        >
          <span>Find Available Slots</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
