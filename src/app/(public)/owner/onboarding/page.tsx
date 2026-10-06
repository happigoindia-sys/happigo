"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Select, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { Store, MapPin, CheckCircle } from "lucide-react";

export default function VenueOnboardingPage() {
  const router = useRouter();
  const toast = useToast();

  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [venueType, setVenueType] = useState<string>("PRIVATE_THEATRE");
  const [locality, setLocality] = useState("Benz Circle");
  const [addressLine, setAddressLine] = useState("");
  const [pincode, setPincode] = useState("520010");
  const [minCapacity, setMinCapacity] = useState(5);
  const [maxCapacity, setMaxCapacity] = useState(25);
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [cancellationPolicy, setCancellationPolicy] = useState(
    "Full refund if cancelled at least 48 hours before slot start time."
  );
  const [houseRules, setHouseRules] = useState(
    "Outside food allowed with prior notice. No smoking or alcohol inside the theatre."
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (description.length < 20) {
      toast("Description must be at least 20 characters.");
      return;
    }

    setSubmitting(true);
    try {
      // Default Vijayawada coordinates for locality
      const coords: Record<string, { lat: number; lng: number }> = {
        "Benz Circle": { lat: 16.5028, lng: 80.648 },
        Moghalrajpuram: { lat: 16.5085, lng: 80.6558 },
        Governorpet: { lat: 16.5147, lng: 80.6277 },
        Gannavaram: { lat: 16.5385, lng: 80.7981 },
        Kanuru: { lat: 16.4866, lng: 80.6865 },
        Patamata: { lat: 16.4962, lng: 80.662 },
      };
      const locCoord = coords[locality] || { lat: 16.5062, lng: 80.648 };

      const payload = {
        name,
        tagline: tagline || undefined,
        description,
        venueType,
        locality,
        addressLine,
        pincode: pincode || undefined,
        latitude: locCoord.lat,
        longitude: locCoord.lng,
        minCapacity: Number(minCapacity),
        maxCapacity: Number(maxCapacity),
        recommendedCapacity: Math.round((Number(minCapacity) + Number(maxCapacity)) / 2),
        cancellationPolicy,
        houseRules,
        contactPhone,
        contactEmail,
      };

      const res = await fetch("/api/owner/venues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.message || data.error?.message || "Submission failed. Please check login.");
      }

      setSubmitted(true);
      toast("Venue listing submitted for review!");
    } catch (err: any) {
      toast(err.message || "Failed to submit venue. You must be logged in as a Venue Owner.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-3xl border border-line bg-surface p-8 shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">Venue Submitted!</h1>
          <p className="mt-2 text-sm text-muted">
            Your venue has been registered under <span className="font-semibold text-ink">{locality}, Vijayawada</span> and is currently in review. Our team will verify and activate your listing within 24 hours.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button onClick={() => router.push("/owner")}>Go to Owner Portal</Button>
            <Button variant="ghost" onClick={() => setSubmitted(false)}>
              Add Another Venue
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-3xl border border-line bg-surface p-6 sm:p-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest text-accent font-semibold">Vijayawada Partner</span>
            <h1 className="text-2xl font-bold">List Your Venue</h1>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">
          Fill in your celebration space details to start receiving verified online bookings.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-stone-700">Venue Name</label>
              <Input
                placeholder="e.g. CineMagic Private Lounge"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-700">Venue Category</label>
              <Select
                value={venueType}
                onChange={(e) => setVenueType(e.target.value)}
                className="mt-1"
              >
                <option value="PRIVATE_THEATRE">Private Theatre</option>
                <option value="PARTY_HALL">Party Hall</option>
                <option value="CELEBRATION_SPACE">Celebration Space</option>
                <option value="BIRTHDAY_VENUE">Birthday Venue</option>
                <option value="OTHER">Other</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-stone-700">Short Catchphrase / Tagline</label>
            <Input
              placeholder="e.g. 4K Dolby Atmos private celebration experience"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="mt-1"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-stone-700">Description (min 20 characters)</label>
            <Textarea
              placeholder="Describe your venue, seating, sound system, decor options, and ideal events..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="mt-1"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-stone-700">Locality in Vijayawada</label>
              <Select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="mt-1"
              >
                <option value="Benz Circle">Benz Circle</option>
                <option value="Moghalrajpuram">Moghalrajpuram</option>
                <option value="Governorpet">Governorpet</option>
                <option value="Patamata">Patamata</option>
                <option value="Kanuru">Kanuru</option>
                <option value="Gannavaram">Gannavaram</option>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-stone-700">Pincode</label>
              <Input
                placeholder="520010"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-stone-700">Detailed Address</label>
            <Input
              placeholder="Door number, Street, Landmark..."
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              required
              className="mt-1"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-stone-700">Min Capacity (Guests)</label>
              <Input
                type="number"
                min={1}
                value={minCapacity}
                onChange={(e) => setMinCapacity(Number(e.target.value))}
                required
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-700">Max Capacity (Guests)</label>
              <Input
                type="number"
                min={1}
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(Number(e.target.value))}
                required
                className="mt-1"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-stone-700">Contact Phone</label>
              <Input
                type="tel"
                placeholder="+91 9876543210"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-700">Contact Email</label>
              <Input
                type="email"
                placeholder="venue@example.com"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                required
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-stone-700">Cancellation Policy</label>
            <Input
              value={cancellationPolicy}
              onChange={(e) => setCancellationPolicy(e.target.value)}
              required
              className="mt-1"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-stone-700">House Rules</label>
            <Input
              value={houseRules}
              onChange={(e) => setHouseRules(e.target.value)}
              required
              className="mt-1"
            />
          </div>

          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? "Submitting Listing..." : "Submit Venue for Verification"}
          </Button>
        </form>
      </div>
    </div>
  );
}
