"use client";

import { useState, useEffect } from "react";
import { formatInrFromPaise } from "@/lib/utils";
import { Button, Input, Select, Badge } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { Calendar, Clock, Users, CheckCircle, Sparkles } from "lucide-react";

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
  const [occasion, setOccasion] = useState<string>("Birthday");

  const [availableSlots, setAvailableSlots] = useState<string[]>([
    "10:00",
    "13:00",
    "16:00",
    "19:00",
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
      const startsAtDate = new Date(`${selectedDate}T${selectedSlot}:00`);
      const payload = {
        spaceId: selectedSpaceId || spaces[0]?.id || "default",
        packageId: selectedPackageId || packages[0]?.id || "default",
        addonIds: selectedAddonIds,
        startsAt: startsAtDate.toISOString(),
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
      <aside className="sticky top-24 h-fit rounded-3xl border border-line bg-surface p-6 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-xl font-semibold">Slot Held for You!</h2>
          <p className="mt-1 text-sm text-muted">
            Booking ID: <span className="font-mono font-medium text-ink">{bookingConfirmed.publicId || bookingConfirmed.id}</span>
          </p>

          <div className="mt-6 w-full rounded-2xl bg-stone-50 p-4 text-left text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-muted">Occasion</span>
              <span className="font-medium">{occasion}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Date & Time</span>
              <span className="font-medium">{selectedDate} @ {selectedSlot}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Total Amount</span>
              <span className="font-medium">{formatInrFromPaise(grandTotal)}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 font-semibold">
              <span>Advance Payable</span>
              <span className="text-accent">{formatInrFromPaise(advanceRequired)}</span>
            </div>
          </div>

          <div className="mt-6 w-full space-y-3">
            <Button
              className="w-full"
              onClick={async () => {
                toast("Connecting with Razorpay gateway...");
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
                  toast(e.message || "Razorpay test mode order created.");
                }
              }}
            >
              Pay Advance ({formatInrFromPaise(advanceRequired)})
            </Button>
            <p className="text-xs text-muted">
              Hold expires automatically if advance is not received within 15 minutes.
            </p>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="sticky top-24 h-fit rounded-3xl border border-line bg-surface p-6 shadow-sm">
      <div className="flex items-baseline justify-between">
        <div>
          <span className="text-2xl font-bold">{formatInrFromPaise(grandTotal)}</span>
          <span className="ml-1 text-xs text-muted">est. total</span>
        </div>
        <Badge tone="ok">Instant Hold</Badge>
      </div>

      <form onSubmit={handleBookNow} className="mt-6 space-y-4">
        {/* Space Selection */}
        {spaces.length > 1 && (
          <div>
            <label className="text-xs font-medium text-stone-700">Select Space / Hall</label>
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
            <label className="text-xs font-medium text-stone-700">Package</label>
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
          <label className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
            <Calendar className="h-3.5 w-3.5" /> Date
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
          <label className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
            <Clock className="h-3.5 w-3.5" /> Time Slot
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {isLoadingSlots ? (
              <span className="col-span-2 text-center text-xs text-muted">Checking slots...</span>
            ) : availableSlots.map((slot) => (
              <button
                type="button"
                key={slot}
                onClick={() => setSelectedSlot(slot)}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                  selectedSlot === slot
                    ? "border-accent bg-accent-soft text-accent font-semibold"
                    : "border-line bg-surface hover:bg-stone-50"
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        {/* Guests & Occasion */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
              <Users className="h-3.5 w-3.5" /> Guests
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
            <label className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
              <Sparkles className="h-3.5 w-3.5" /> Occasion
            </label>
            <Select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="mt-1"
            >
              <option value="Birthday">Birthday</option>
              <option value="Anniversary">Anniversary</option>
              <option value="Private Screening">Screening</option>
              <option value="Get Together">Get Together</option>
              <option value="Other">Other</option>
            </Select>
          </div>
        </div>

        {/* Optional Add-ons */}
        {venueAddons.length > 0 && (
          <div>
            <label className="text-xs font-medium text-stone-700">Recommended Add-ons</label>
            <div className="mt-2 space-y-2">
              {venueAddons.map((addon: any) => {
                const isSelected = selectedAddonIds.includes(addon.id);
                return (
                  <label
                    key={addon.id}
                    className={`flex items-center justify-between rounded-xl border p-2.5 text-xs cursor-pointer transition ${
                      isSelected
                        ? "border-accent bg-accent-soft text-ink"
                        : "border-line hover:bg-stone-50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleAddon(addon.id)}
                        className="rounded accent-accent"
                      />
                      <span>{addon.name}</span>
                    </div>
                    <span className="font-medium">{formatInrFromPaise(addon.pricePaise)}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Customer Details */}
        <div className="border-t border-line pt-3 space-y-3">
          <div>
            <label className="text-xs font-medium text-stone-700">Your Name</label>
            <Input
              placeholder="Full name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mt-1"
              required
            />
          </div>
          <div>
            <label className="text-xs font-medium text-stone-700">Phone Number (for SMS & WhatsApp)</label>
            <Input
              placeholder="+91 9876543210"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="mt-1"
              required
            />
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="rounded-2xl bg-stone-50 p-3 text-xs space-y-1.5 text-stone-600">
          <div className="flex justify-between">
            <span>Package base price</span>
            <span>{formatInrFromPaise(packagePrice)}</span>
          </div>
          {addonsTotal > 0 && (
            <div className="flex justify-between">
              <span>Selected add-ons</span>
              <span>{formatInrFromPaise(addonsTotal)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-line/60 pt-1.5 font-semibold text-ink">
            <span>Payable Advance (30%)</span>
            <span className="text-accent">{formatInrFromPaise(advanceRequired)}</span>
          </div>
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Holding Slot..." : `Reserve Slot · ${formatInrFromPaise(advanceRequired)} Advance`}
        </Button>
      </form>
    </aside>
  );
}
