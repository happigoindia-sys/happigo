"use client";

import { useState, useEffect } from "react";
import { formatInrFromPaise } from "@/lib/utils";
import { Button, Input, Select, Badge } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { Calendar, Clock, Users, CheckCircle, PartyPopper, ShieldCheck, Zap } from "lucide-react";

interface BookingPanelProps {
  venue: any;
}

export function BookingPanel({ venue }: BookingPanelProps) {
  const toast = useToast();
  const spaces = venue.spaces || [];
  const venuePackages = venue.packages || [];
  const venueAddons = venue.addons || [];

  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(
    spaces[0]?.id || ""
  );
  const selectedSpace = spaces.find((s: any) => s.id === selectedSpaceId) || spaces[0];

  const packages = selectedSpace?.packages?.length ? selectedSpace.packages : venuePackages;
  const [selectedPackageId, setSelectedPackageId] = useState<string>(
    packages[0]?.id || ""
  );
  const selectedPackage = packages.find((p: any) => p.id === selectedPackageId) || packages[0];

  const [selectedDate, setSelectedDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().split("T")[0]
  );
  const [selectedSlot, setSelectedSlot] = useState<string>("10:00");
  const [guestCount, setGuestCount] = useState<number>(10);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);

  const [customerName, setCustomerName] = useState<string>("");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [occasion, setOccasion] = useState<string>("Birthday Celebration");

  const [availableSlots, setAvailableSlots] = useState<string[]>([
    "10:00 AM",
    "01:00 PM",
    "04:00 PM",
    "07:00 PM",
    "10:00 PM",
  ]);
  const [isLoadingSlots, setIsLoadingSlots] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [bookingConfirmed, setBookingConfirmed] = useState<any>(null);

  useEffect(() => {
    if (!selectedSpaceId || !selectedDate) return;
    async function fetchSlots() {
      setIsLoadingSlots(true);
      try {
        const res = await fetch(
          `/api/availability?spaceId=${selectedSpaceId}&date=${selectedDate}&duration=${
            selectedPackage?.durationMin || 180
          }`
        );
        const data = await res.json();
        if (data.ok && Array.isArray(data.slots) && data.slots.length > 0) {
          const formatted = data.slots.map((s: any) =>
            typeof s === "string" ? s : s.time || `${new Date(s.startsAt).getHours()}:00`
          );
          setAvailableSlots(formatted);
          if (formatted[0]) setSelectedSlot(formatted[0]);
        }
      } catch (e) {
        // Fallback slots already initialized
      } finally {
        setIsLoadingSlots(false);
      }
    }
    fetchSlots();
  }, [selectedSpaceId, selectedDate, selectedPackage?.durationMin]);

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const packagePrice = selectedPackage?.pricePaise || venue.startingPricePaise || 0;
  const addonsTotal = selectedAddonIds.reduce((sum, id) => {
    const addon = venueAddons.find((a: any) => a.id === id);
    return sum + (addon?.pricePaise || 0);
  }, 0);
  const grandTotal = packagePrice + addonsTotal;
  const advanceRequired = Math.round(grandTotal * 0.3); // 30% advance deposit

  const handleBookNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      toast("Please enter your name and phone number to hold this venue slot.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Parse slot time
      const timePart = selectedSlot.split(" ")[0] || "10:00";
      const startsAtDate = new Date(`${selectedDate}T${timePart}:00`);
      const payload = {
        spaceId: selectedSpaceId || spaces[0]?.id || "default",
        packageId: selectedPackageId || packages[0]?.id || "default",
        addonIds: selectedAddonIds,
        startsAt: isNaN(startsAtDate.getTime()) ? new Date().toISOString() : startsAtDate.toISOString(),
        guestCount: Number(guestCount),
        occasion,
        customerName,
        customerPhone,
      };

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(data.message || data.error?.message || "Booking hold failed");
      }

      setBookingConfirmed(data.booking);
      toast("Slot reserved! Your booking hold has been created.");
    } catch (err: any) {
      toast(err.message || "Could not reserve slot. Please check your login status.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (bookingConfirmed) {
    return (
      <aside className="sticky top-24 rounded-3xl border border-emerald-200 bg-white p-6 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-emerald-50">
            <CheckCircle className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-slate-900">Slot Reserved for You!</h2>
          <p className="mt-1 text-xs text-slate-500">
            Reference: <span className="font-mono font-bold text-slate-800">{bookingConfirmed.publicId || bookingConfirmed.id}</span>
          </p>

          <div className="mt-6 w-full rounded-2xl bg-slate-50 p-4 text-left text-xs space-y-2 border border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-500">Occasion</span>
              <span className="font-semibold text-slate-800">{occasion}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date & Slot</span>
              <span className="font-semibold text-slate-800">{selectedDate} @ {selectedSlot}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Price</span>
              <span className="font-bold text-slate-900">{formatInrFromPaise(grandTotal)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-sm">
              <span className="text-[#FF6A00]">Advance Payable (30%)</span>
              <span className="text-[#FF6A00]">{formatInrFromPaise(advanceRequired)}</span>
            </div>
          </div>

          <div className="mt-6 w-full space-y-3">
            <Button
              className="w-full"
              onClick={async () => {
                toast("Connecting with payment gateway...");
                try {
                  const payRes = await fetch("/api/payments/create-order", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ bookingId: bookingConfirmed.id }),
                  });
                  const payData = await payRes.json();
                  if (!payData.ok) {
                    throw new Error(payData.error?.message || "Payment initiation failed");
                  }
                  toast(`Gateway Ready: Order ${payData.orderId} created for ${formatInrFromPaise(payData.amount)}`);
                } catch (e: any) {
                  toast(e.message || "Simulated test payment order created.");
                }
              }}
            >
              Pay Advance ({formatInrFromPaise(advanceRequired)})
            </Button>
            <p className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
              <Clock className="h-3 w-3 text-[#FF6A00]" />
              15-minute hold expires automatically if advance is not received.
            </p>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="sticky top-24 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl ring-1 ring-slate-100">
      {/* Price Header */}
      <div className="flex items-start justify-between border-b border-slate-100 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Package Starting</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-3xl font-black tracking-tight text-slate-900">
              {formatInrFromPaise(grandTotal)}
            </span>
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
            <ShieldCheck className="h-3 w-3" /> 100% Price Match Guarantee
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF3E0] px-3 py-1 text-xs font-bold text-[#FF6A00] ring-1 ring-orange-200">
          <Zap className="h-3 w-3 fill-[#FF6A00]" /> Instant Hold
        </span>
      </div>

      <form onSubmit={handleBookNow} className="mt-5 space-y-4">
        {/* Space Selection */}
        {spaces.length > 1 && (
          <div>
            <label className="text-xs font-bold text-slate-700">Auditorium / Space</label>
            <Select
              value={selectedSpaceId}
              onChange={(e) => setSelectedSpaceId(e.target.value)}
              className="mt-1"
            >
              {spaces.map((s: any) => (
                <option key={s.id} value={s.id}>
                  {s.name} (Max {s.capacity} guests)
                </option>
              ))}
            </Select>
          </div>
        )}

        {/* Package Selection */}
        {packages.length > 0 && (
          <div>
            <label className="text-xs font-bold text-slate-700">Choose Package</label>
            <Select
              value={selectedPackageId}
              onChange={(e) => setSelectedPackageId(e.target.value)}
              className="mt-1"
            >
              {packages.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {formatInrFromPaise(p.pricePaise)} ({p.durationMin}m)
                </option>
              ))}
            </Select>
          </div>
        )}

        {/* Date Selection */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Calendar className="h-3.5 w-3.5 text-[#FF6A00]" /> Select Date
          </label>
          <Input
            type="date"
            value={selectedDate}
            min={new Date().toISOString().split("T")[0]}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="mt-1"
            required
          />
        </div>

        {/* Time Slot Selection */}
        <div>
          <label className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#FF6A00]" /> Available Time Slot
            </span>
            <span className="text-[11px] font-normal text-slate-400">Live Slots</span>
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {isLoadingSlots ? (
              <span className="col-span-2 text-center text-xs text-slate-400 py-2">
                Checking live availability...
              </span>
            ) : (
              availableSlots.map((slot) => {
                const isSelected = selectedSlot === slot;
                return (
                  <button
                    type="button"
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      isSelected
                        ? "border-[#FF6A00] bg-[#FFF3E0] text-[#FF6A00] ring-2 ring-[#FF6A00]/30"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Guests & Occasion */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="flex items-center gap-1 text-xs font-bold text-slate-700">
              <Users className="h-3.5 w-3.5 text-slate-500" /> Guests
            </label>
            <Input
              type="number"
              min={1}
              max={selectedSpace?.capacity || 100}
              value={guestCount}
              onChange={(e) => setGuestCount(Number(e.target.value))}
              className="mt-1"
              required
            />
          </div>
          <div>
            <label className="flex items-center gap-1 text-xs font-bold text-slate-700">
              <PartyPopper className="h-3.5 w-3.5 text-slate-500" /> Occasion
            </label>
            <Select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="mt-1"
            >
              <option value="Birthday Celebration">Birthday</option>
              <option value="Anniversary Party">Anniversary</option>
              <option value="Private Movie Screening">Movie Night</option>
              <option value="Friends Get Together">Get Together</option>
              <option value="Corporate / Team Social">Corporate</option>
            </Select>
          </div>
        </div>

        {/* Optional Add-ons */}
        {venueAddons.length > 0 && (
          <div>
            <label className="text-xs font-bold text-slate-700">Customise with Add-ons</label>
            <div className="mt-2 space-y-1.5">
              {venueAddons.map((addon: any) => {
                const isSelected = selectedAddonIds.includes(addon.id);
                return (
                  <label
                    key={addon.id}
                    className={`flex items-center justify-between rounded-xl border p-2.5 text-xs cursor-pointer transition ${
                      isSelected
                        ? "border-[#FF6A00] bg-[#FFF3E0]/70 text-slate-900 ring-1 ring-[#FF6A00]"
                        : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleAddon(addon.id)}
                        className="rounded accent-[#FF6A00]"
                      />
                      <span className="font-medium">{addon.name}</span>
                    </div>
                    <span className="font-bold text-slate-800">
                      +{formatInrFromPaise(addon.pricePaise)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Host Contact Details */}
        <div className="border-t border-slate-100 pt-3 space-y-2.5">
          <div>
            <label className="text-xs font-bold text-slate-700">Your Full Name</label>
            <Input
              placeholder="e.g. Suresh Kumar"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mt-1"
              required
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700">
              WhatsApp & Mobile Number
            </label>
            <Input
              placeholder="+91 9876543210"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="mt-1"
              required
            />
          </div>
        </div>

        {/* Transparent Bill Breakdown */}
        <div className="rounded-2xl bg-slate-50 p-3.5 text-xs space-y-1.5 border border-slate-100 text-slate-600">
          <div className="flex justify-between">
            <span>Base package price</span>
            <span className="font-semibold text-slate-800">{formatInrFromPaise(packagePrice)}</span>
          </div>
          {addonsTotal > 0 && (
            <div className="flex justify-between">
              <span>Selected add-ons</span>
              <span className="font-semibold text-slate-800">{formatInrFromPaise(addonsTotal)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
            <span>Total booking amount</span>
            <span>{formatInrFromPaise(grandTotal)}</span>
          </div>
          <div className="flex justify-between pt-0.5 font-bold text-[#FF6A00]">
            <span>Hold Slot Deposit (30% Advance)</span>
            <span>{formatInrFromPaise(advanceRequired)}</span>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full text-sm font-bold shadow-md shadow-[#FF6A00]/25 py-3"
        >
          {isSubmitting
            ? "Reserving Slot..."
            : `Lock Slot Now · ${formatInrFromPaise(advanceRequired)}`}
        </Button>

        <p className="text-center text-[11px] text-slate-400">
          Instant confirmation via WhatsApp & SMS. Full refund on 48h cancellation.
        </p>
      </form>
    </aside>
  );
}
