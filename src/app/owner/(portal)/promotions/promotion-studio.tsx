"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  PROMOTION_PLACEMENTS,
  DURATION_OPTIONS,
  BANNER_PRESET_IMAGES,
  HAPPIGO_PROMO_UPI,
  COMMISSION_BOOST_EXTRA_PCT,
  calculatePromotionTerms,
  type PlacementKey,
  type BillingModeKey,
  type DurationDays,
} from "@/lib/promotions/plans";
import { formatInrFromPaise } from "@/lib/utils";
import {
  Megaphone,
  CheckCircle2,
  Clock,
  XCircle,
  PauseCircle,
  MousePointerClick,
  IndianRupee,
  Copy,
  Check,
  AlertCircle,
} from "lucide-react";

interface OwnerVenueOption {
  id: string;
  name: string;
  slug: string;
  locality: string;
  venueType: string;
  primaryImage: string;
}

interface ExistingPromotion {
  id: string;
  venueId: string;
  venueName: string;
  venueLocality: string;
  placement: string;
  billingMode: string;
  durationDays: number;
  pricePaise: number;
  extraCommissionPct: number;
  brandTag: string;
  headline: string;
  offerLine: string;
  ctaText: string;
  imageUrl: string;
  paymentStatus: string;
  paymentRef: string | null;
  status: string;
  rejectionReason: string | null;
  startsAt: string;
  endsAt: string;
  clicks: number;
  createdAt: string;
}

export function PromotionStudio({
  venues,
  initialPromotions,
}: {
  venues: OwnerVenueOption[];
  initialPromotions: ExistingPromotion[];
}) {
  const router = useRouter();
  const [promotions, setPromotions] = useState<ExistingPromotion[]>(initialPromotions);

  const firstVenue = venues[0];
  const [venueId, setVenueId] = useState(firstVenue?.id ?? "");
  const [placement, setPlacement] = useState<PlacementKey>("HERO_BANNER");
  const [billingMode, setBillingMode] = useState<BillingModeKey>("FIXED_PREPAID");
  const [durationDays, setDurationDays] = useState<DurationDays>(7);

  const [brandTag, setBrandTag] = useState(
    firstVenue ? firstVenue.venueType.replaceAll("_", " ") : "PRIVATE 4K THEATRE"
  );
  const [headline, setHeadline] = useState("GET ₹500 OFF WEEKEND SLOTS");
  const [offerLine, setOfferLine] = useState(
    firstVenue
      ? `${firstVenue.name.toUpperCase()} · ${firstVenue.locality.toUpperCase()}`
      : "4K DOLBY ATMOS · BENZ CIRCLE"
  );
  const [ctaText, setCtaText] = useState("Book Slot Now");
  const [footnote, setFootnote] = useState("*Limited celebration slots · Instant confirmation");
  const [imageUrl, setImageUrl] = useState(
    firstVenue?.primaryImage || BANNER_PRESET_IMAGES[0].url
  );
  const [startsAt, setStartsAt] = useState(() => new Date().toISOString().split("T")[0]);
  const [paymentRef, setPaymentRef] = useState("");

  const [copiedUpi, setCopiedUpi] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const selectedVenue = venues.find((v) => v.id === venueId) ?? firstVenue;
  const terms = calculatePromotionTerms(placement, billingMode, durationDays);

  const handleVenueChange = (newId: string) => {
    setVenueId(newId);
    const v = venues.find((item) => item.id === newId);
    if (v) {
      setBrandTag(v.venueType.replaceAll("_", " "));
      setOfferLine(`${v.name.toUpperCase()} · ${v.locality.toUpperCase()}`);
      if (v.primaryImage) setImageUrl(v.primaryImage);
    }
  };

  const copyUpi = () => {
    navigator.clipboard?.writeText(HAPPIGO_PROMO_UPI.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/owner/promotions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          venueId,
          placement,
          billingMode,
          durationDays,
          brandTag,
          headline,
          offerLine,
          ctaText,
          footnote,
          imageUrl,
          startsAt,
          paymentRef: billingMode === "FIXED_PREPAID" ? paymentRef.trim() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || data?.error || "Failed to submit promotion request.");
      }

      const p = data.promotion;
      const newEntry: ExistingPromotion = {
        id: p.id,
        venueId: p.venueId,
        venueName: p.venue?.name || selectedVenue?.name || "Venue",
        venueLocality: p.venue?.locality || selectedVenue?.locality || "Vijayawada",
        placement: p.placement,
        billingMode: p.billingMode,
        durationDays: p.durationDays,
        pricePaise: p.pricePaise,
        extraCommissionPct: p.extraCommissionPct,
        brandTag: p.brandTag,
        headline: p.headline,
        offerLine: p.offerLine,
        ctaText: p.ctaText,
        imageUrl: p.imageUrl,
        paymentStatus: p.paymentStatus,
        paymentRef: p.paymentRef,
        status: p.status,
        rejectionReason: p.rejectionReason,
        startsAt: p.startsAt,
        endsAt: p.endsAt,
        clicks: p.clicks ?? 0,
        createdAt: p.createdAt,
      };
      setPromotions((prev) => [newEntry, ...prev]);
      setPaymentRef("");
      setSuccessMsg(
        "Promotion request submitted! Happigo Admin will verify your payment and approve your banner shortly."
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  if (venues.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-10 text-center">
        <Megaphone className="mx-auto h-10 w-10 text-[#FF6A00]" />
        <h2 className="mt-3 text-lg font-bold text-ink">No Venues Found</h2>
        <p className="mt-1 text-sm text-muted">
          List and get your venue approved first before booking a homepage promotion slot.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Live Split-Banner Preview */}
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6A00]">
              Live Homepage Banner Preview
            </span>
            <p className="text-xs text-muted">
              Your promotion auto-renders cleanly inside Happigo&apos;s official homepage template once approved by Admin.
            </p>
          </div>
          <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold text-[#FF6A00]">
            {PROMOTION_PLACEMENTS[placement].title}
          </span>
        </div>

        <div className="relative h-[230px] sm:h-[260px] w-full overflow-hidden rounded-[10px] bg-[#141416] shadow-md">
          <div className="grid h-full grid-cols-1 md:grid-cols-12">
            <div className="relative z-10 col-span-1 md:col-span-5 flex flex-col justify-center bg-gradient-to-br from-[#1A1A1F] via-[#261A12] to-[#111114] px-6 sm:px-8 py-5 text-white">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <Image
                  src="/brand/happigo-symbol-clean.png"
                  alt="Happigo"
                  width={28}
                  height={23}
                  style={{ width: "auto" }}
                  className="h-5 object-contain"
                />
                <span className="text-base font-black tracking-tight text-white">
                  Happi<span className="text-[#FF6A00]">go</span>
                </span>
                <span className="rounded bg-[#FF6A00]/20 border border-[#FF6A00]/40 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#FFA726] uppercase">
                  {brandTag || "SPONSORED"}
                </span>
                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-zinc-300">
                  Promoted
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-tight mt-0.5">
                {headline || "Your Promotion Headline"}
              </h3>
              <p className="text-xs font-medium text-orange-200/90 tracking-wide mt-1">
                {offerLine || "Special Celebration Offer"}
              </p>

              <div className="mt-4">
                <span className="inline-flex items-center justify-center rounded-[5px] bg-[#FF6A00] px-5 py-2 text-xs font-bold text-white shadow-md">
                  {ctaText || "Book Slot Now"}
                </span>
              </div>

              {footnote && <p className="mt-2.5 text-[10px] text-zinc-400">{footnote}</p>}
            </div>

            <div className="relative hidden md:block md:col-span-7 h-full overflow-hidden">
              <Image
                src={imageUrl || BANNER_PRESET_IMAGES[0].url}
                alt={selectedVenue?.name || "Banner Preview"}
                fill
                sizes="600px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#141416] via-[#141416]/30 to-black/25" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                <p className="text-[10px] font-semibold tracking-[0.25em] text-[#FFA726] uppercase mb-1">
                  FEATURED VENUE · VIJAYAWADA
                </p>
                <p className="text-3xl font-black tracking-[0.08em] text-white uppercase drop-shadow-md">
                  {selectedVenue?.name || "Your Venue"}
                </p>
                <p className="mt-1.5 text-[11px] font-medium tracking-[0.18em] text-zinc-200 uppercase">
                  {selectedVenue?.locality || "Vijayawada"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Promotion Request Builder Form */}
      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Placement & Venue */}
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm space-y-5">
            <h2 className="text-base font-bold text-ink">1. Select Venue &amp; Promotion Slot</h2>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">Venue to Promote</label>
              <select
                value={venueId}
                onChange={(e) => handleVenueChange(e.target.value)}
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm font-medium text-ink focus:border-[#FF6A00] focus:outline-none"
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.locality}, Vijayawada)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {(Object.keys(PROMOTION_PLACEMENTS) as PlacementKey[]).map((key) => {
                const item = PROMOTION_PLACEMENTS[key];
                const active = placement === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPlacement(key)}
                    className={`rounded-xl border p-4 text-left transition cursor-pointer ${
                      active
                        ? "border-[#FF6A00] bg-orange-50/70 ring-1 ring-[#FF6A00]"
                        : "border-line bg-white hover:border-zinc-300"
                    }`}
                  >
                    <span className="inline-block rounded bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#FF6A00] uppercase">
                      {item.badge}
                    </span>
                    <p className="mt-2 text-sm font-bold text-ink">{item.title}</p>
                    <p className="mt-1 text-[11px] text-muted leading-snug">{item.subtitle}</p>
                    <p className="mt-3 text-sm font-extrabold text-[#FF6A00]">
                      From {formatInrFromPaise(item.pricesPaise[7])}/wk
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Banner Copy & Background Photo */}
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-ink">2. Customize Promotion Copy &amp; Background</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Category Tag (max 40 chars)
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={brandTag}
                  onChange={(e) => setBrandTag(e.target.value)}
                  className="w-full rounded-xl border border-line px-3.5 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  CTA Button Text (max 24 chars)
                </label>
                <input
                  type="text"
                  required
                  maxLength={24}
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  className="w-full rounded-xl border border-line px-3.5 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Main Offer Headline (max 70 chars)
              </label>
              <input
                type="text"
                required
                maxLength={70}
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. GET ₹500 OFF WEEKEND 4K THEATRE SLOTS"
                className="w-full rounded-xl border border-line px-3.5 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Sub-headline / Venue Highlight (max 90 chars)
              </label>
              <input
                type="text"
                required
                maxLength={90}
                value={offerLine}
                onChange={(e) => setOfferLine(e.target.value)}
                className="w-full rounded-xl border border-line px-3.5 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Footnote / Terms</label>
                <input
                  type="text"
                  maxLength={80}
                  value={footnote}
                  onChange={(e) => setFootnote(e.target.value)}
                  className="w-full rounded-xl border border-line px-3.5 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Preferred Start Date</label>
                <input
                  type="date"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  className="w-full rounded-xl border border-line px-3.5 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Banner Background Photo (Choose HD Preset or Paste Venue Image URL)
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-2.5">
                {BANNER_PRESET_IMAGES.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    className={`relative aspect-[4/3] overflow-hidden rounded-lg border-2 transition cursor-pointer ${
                      imageUrl === preset.url ? "border-[#FF6A00] scale-[1.02]" : "border-transparent opacity-80 hover:opacity-100"
                    }`}
                    title={preset.label}
                  >
                    <Image src={preset.url} alt={preset.label} fill sizes="100px" className="object-cover" />
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or /venues/theatre_benz_circle.jpg"
                className="w-full rounded-xl border border-line px-3.5 py-2 text-xs text-zinc-700 focus:border-[#FF6A00] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Billing Mode, Duration, Payment & Submit */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm space-y-5 sticky top-20">
            <h2 className="text-base font-bold text-ink">3. Plan &amp; Payment</h2>

            {/* Billing Mode Selector */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setBillingMode("FIXED_PREPAID")}
                className={`rounded-xl border p-3 text-left text-xs transition cursor-pointer ${
                  billingMode === "FIXED_PREPAID"
                    ? "border-[#FF6A00] bg-orange-50 font-bold text-[#FF6A00]"
                    : "border-line bg-white text-zinc-600"
                }`}
              >
                <p className="font-bold">Fixed Prepaid</p>
                <p className="text-[10px] font-normal text-zinc-500 mt-0.5">Pay flat slot fee</p>
              </button>
              <button
                type="button"
                onClick={() => setBillingMode("COMMISSION_BOOST")}
                className={`rounded-xl border p-3 text-left text-xs transition cursor-pointer ${
                  billingMode === "COMMISSION_BOOST"
                    ? "border-[#FF6A00] bg-orange-50 font-bold text-[#FF6A00]"
                    : "border-line bg-white text-zinc-600"
                }`}
              >
                <p className="font-bold">₹0 Upfront</p>
                <p className="text-[10px] font-normal text-zinc-500 mt-0.5">
                  +{COMMISSION_BOOST_EXTRA_PCT}% on promo bookings
                </p>
              </button>
            </div>

            {/* Duration Pills */}
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-2">Campaign Duration</label>
              <div className="grid grid-cols-3 gap-2">
                {DURATION_OPTIONS.map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setDurationDays(days)}
                    className={`rounded-xl border py-2.5 text-center text-xs font-bold transition cursor-pointer ${
                      durationDays === days
                        ? "border-[#FF6A00] bg-[#FF6A00] text-white"
                        : "border-line bg-white text-ink hover:border-zinc-300"
                    }`}
                  >
                    {days} Days
                  </button>
                ))}
              </div>
            </div>

            {/* Summary Box */}
            <div className="rounded-xl bg-stone-50 border border-line p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted">Placement</span>
                <span className="font-semibold text-ink">{PROMOTION_PLACEMENTS[placement].title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Duration</span>
                <span className="font-semibold text-ink">{durationDays} Days</span>
              </div>
              <div className="border-t border-line pt-2 flex items-center justify-between text-sm font-bold text-ink">
                <span>Total Payable</span>
                <span className="text-[#FF6A00] text-lg">
                  {billingMode === "COMMISSION_BOOST"
                    ? `₹0 (+${terms.extraCommissionPct}% comm.)`
                    : formatInrFromPaise(terms.pricePaise)}
                </span>
              </div>
            </div>

            {/* UPI Payment Section (for Fixed Prepaid) */}
            {billingMode === "FIXED_PREPAID" ? (
              <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#111111] flex items-center gap-1.5">
                    <IndianRupee className="h-3.5 w-3.5 text-[#FF6A00]" />
                    Pay via UPI to Activate
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-white border border-orange-200/80 px-3 py-2 text-xs">
                  <div>
                    <p className="font-bold text-ink">{HAPPIGO_PROMO_UPI.upiId}</p>
                    <p className="text-[10px] text-muted">{HAPPIGO_PROMO_UPI.payeeName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={copyUpi}
                    className="inline-flex items-center gap-1 rounded bg-orange-100 px-2 py-1 text-[11px] font-bold text-[#FF6A00] hover:bg-orange-200 cursor-pointer"
                  >
                    {copiedUpi ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedUpi ? "Copied" : "Copy"}</span>
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 mb-1">
                    UPI Transaction ID / UTR Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentRef}
                    onChange={(e) => setPaymentRef(e.target.value)}
                    placeholder="e.g. 433712984561"
                    className="w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-xs font-medium text-ink focus:border-[#FF6A00] focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs text-emerald-900">
                No upfront fee required. If approved by Happigo Admin, an extra{" "}
                <strong>{COMMISSION_BOOST_EXTRA_PCT}% commission</strong> applies on confirmed bookings during your {durationDays}-day spotlight.
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#FF6A00] hover:bg-[#E65100] disabled:opacity-60 py-3 text-sm font-bold text-white shadow-sm transition cursor-pointer"
            >
              {submitting ? "Submitting for Admin Approval..." : "Submit Promotion for Admin Approval"}
            </button>
          </div>
        </div>
      </form>

      {/* Partner's Submitted Campaigns & Performance Table */}
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <h2 className="text-base font-bold text-ink mb-4">Your Promotion Campaigns</h2>
        {promotions.length === 0 ? (
          <p className="text-sm text-muted">
            You haven&apos;t submitted any promotions yet. Launch your first homepage banner above!
          </p>
        ) : (
          <div className="divide-y divide-line">
            {promotions.map((promo) => (
              <div
                key={promo.id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-zinc-200">
                    <Image
                      src={promo.imageUrl}
                      alt={promo.headline}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-ink">{promo.headline}</span>
                      <StatusPill status={promo.status} />
                    </div>
                    <p className="text-xs text-muted mt-0.5">
                      {promo.venueName} · {promo.placement.replaceAll("_", " ")} · {promo.durationDays} days ·{" "}
                      {promo.billingMode === "COMMISSION_BOOST"
                        ? `₹0 upfront (+${promo.extraCommissionPct}% comm.)`
                        : formatInrFromPaise(promo.pricePaise)}
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Window: {new Date(promo.startsAt).toLocaleDateString("en-IN")} –{" "}
                      {new Date(promo.endsAt).toLocaleDateString("en-IN")}
                      {promo.paymentRef ? ` · Ref: ${promo.paymentRef}` : ""}
                    </p>
                    {promo.rejectionReason && (
                      <p className="text-xs text-red-600 mt-1 font-medium">
                        Admin Note: {promo.rejectionReason}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs shrink-0">
                  <div className="rounded-xl bg-stone-50 border border-line px-3.5 py-2 text-center">
                    <div className="flex items-center justify-center gap-1 font-bold text-ink text-sm">
                      <MousePointerClick className="h-3.5 w-3.5 text-[#FF6A00]" />
                      <span>{promo.clicks}</span>
                    </div>
                    <p className="text-[10px] text-muted">Banner Clicks</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  if (status === "APPROVED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
        <CheckCircle2 className="h-3 w-3" /> Live / Approved
      </span>
    );
  }
  if (status === "PENDING_APPROVAL" || status === "PENDING_PAYMENT") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
        <Clock className="h-3 w-3" /> Pending Admin Approval
      </span>
    );
  }
  if (status === "PAUSED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-200 px-2.5 py-0.5 text-[11px] font-bold text-zinc-700">
        <PauseCircle className="h-3 w-3" /> Paused
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
      <XCircle className="h-3 w-3" /> {status.replaceAll("_", " ")}
    </span>
  );
}
