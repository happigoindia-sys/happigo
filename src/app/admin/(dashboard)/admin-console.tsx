"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { formatInrFromPaise } from "@/lib/utils";
import { BANNER_PRESET_IMAGES } from "@/lib/promotions/plans";
import { AdminPromotionActions } from "./promotion-actions";
import { Badge, StatusBadge } from "@/components/ui/primitives";
import {
  LayoutDashboard,
  Building2,
  Megaphone,
  CalendarCheck,
  Users,
  MessageSquare,
  FileText,
  Plus,
  Star,
  Check,
  X,
  Trash2,
  ExternalLink,
  Banknote,
  Percent,
  MousePointerClick,
  Search,
  ShieldCheck,
  Ban,
  Send,
  Smartphone,
} from "lucide-react";

type AdminTab =
  | "overview"
  | "venues"
  | "promotions"
  | "bookings"
  | "users"
  | "tickets"
  | "audit";

export interface AdminVenueRow {
  id: string;
  name: string;
  slug: string;
  venueType: string;
  locality: string;
  status: string;
  isFeatured: boolean;
  isVerified: boolean;
  startingPricePaise: number;
  minCapacity: number;
  maxCapacity: number;
  ownerName: string;
  ownerEmail: string;
  primaryImage: string;
  bookingsCount: number;
  createdAt: string;
}

export interface AdminPromoRow {
  id: string;
  venueId: string;
  venueName: string;
  venueLocality: string;
  ownerName: string;
  ownerEmail: string;
  placement: string;
  billingMode: string;
  durationDays: number;
  pricePaise: number;
  extraCommissionPct: number;
  headline: string;
  offerLine: string;
  imageUrl: string;
  paymentRef: string | null;
  status: string;
  startsAt: string;
  endsAt: string;
  clicks: number;
}

export interface AdminBookingRow {
  id: string;
  publicId: string;
  venueName: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  occasion: string | null;
  guestCount: number;
  startsAt: string;
  totalAmountPaise: number;
  paidAmountPaise: number;
  status: string;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  status: string;
  verified: boolean;
  createdAt: string;
}

export interface AdminTicketRow {
  id: string;
  subject: string;
  body: string;
  status: string;
  customerName: string;
  customerEmail: string;
  createdAt: string;
}

export interface AdminAuditRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorEmail: string | null;
  createdAt: string;
}

interface AdminConsoleProps {
  currentAdminId: string;
  stats: {
    verifiedVenues: number;
    pendingVenues: number;
    customers: number;
    gmvPaise: number;
    commissionPaise: number;
    approvedPromoRevenuePaise: number;
    pendingPromos: number;
    openTickets: number;
  };
  venues: AdminVenueRow[];
  promotions: AdminPromoRow[];
  bookings: AdminBookingRow[];
  users: AdminUserRow[];
  tickets: AdminTicketRow[];
  auditLogs: AdminAuditRow[];
}

export function AdminConsole({
  currentAdminId,
  stats,
  venues,
  promotions,
  bookings,
  users,
  tickets,
  auditLogs,
}: AdminConsoleProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [venueSearch, setVenueSearch] = useState("");
  const [testPhone, setTestPhone] = useState("");
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);

  // Add Venue Form State
  const [showAddVenue, setShowAddVenue] = useState(false);
  const [vName, setVName] = useState("");
  const [vType, setVType] = useState("PRIVATE_THEATRE");
  const [vLocality, setVLocality] = useState("Benz Circle");
  const [vAddress, setVAddress] = useState("MG Road, Benz Circle, Vijayawada");
  const [vDesc, setVDesc] = useState(
    "Private 4K Dolby Atmos celebration theatre with plush VIP recliners, custom birthday decor, and high-speed OTT streaming."
  );
  const [vMinCap, setVMinCap] = useState(2);
  const [vMaxCap, setVMaxCap] = useState(18);
  const [vPrice, setVPrice] = useState(1499);
  const [vImage, setVImage] = useState(BANNER_PRESET_IMAGES[0].url);
  const [vFeatured, setVFeatured] = useState(true);

  // Add Banner Form State
  const [showAddBanner, setShowAddBanner] = useState(false);
  const [bVenueId, setBVenueId] = useState(venues[0]?.id ?? "");
  const [bPlacement, setBPlacement] = useState("HERO_BANNER");
  const [bDays, setBDays] = useState(15);
  const [bPrice, setBPrice] = useState(999);
  const [bTag, setBTag] = useState("PRIVATE 4K THEATRE");
  const [bHeadline, setBHeadline] = useState("FLAT ₹500 OFF WEEKEND SLOTS");
  const [bOffer, setBOffer] = useState("4K DOLBY ATMOS · BENZ CIRCLE, VIJAYAWADA");
  const [bImage, setBImage] = useState(BANNER_PRESET_IMAGES[0].url);

  const flash = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const callAdminApi = async (payload: Record<string, unknown>, idKey = "global") => {
    setBusyId(idKey);
    try {
      const res = await fetch("/api/admin/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || "Action failed.");
      }
      router.refresh();
      return data;
    } catch (err: any) {
      flash(err.message || "Something went wrong.");
      return null;
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await callAdminApi(
      {
        action: "CREATE_VENUE",
        name: vName,
        venueType: vType,
        locality: vLocality,
        addressLine: vAddress,
        description: vDesc,
        minCapacity: Number(vMinCap),
        maxCapacity: Number(vMaxCap),
        startingPriceRupees: Number(vPrice),
        imageUrl: vImage,
        isFeatured: vFeatured,
        autoApprove: true,
      },
      "create-venue"
    );
    if (res) {
      setVName("");
      setShowAddVenue(false);
      flash("Venue created & published live on happigo.in!");
    }
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bVenueId) {
      flash("Create or select a venue first to attach a homepage banner.");
      return;
    }
    const res = await callAdminApi(
      {
        action: "CREATE_BANNER",
        venueId: bVenueId,
        placement: bPlacement,
        durationDays: Number(bDays),
        priceRupees: Number(bPrice),
        brandTag: bTag,
        headline: bHeadline,
        offerLine: bOffer,
        imageUrl: bImage,
      },
      "create-banner"
    );
    if (res) {
      setShowAddBanner(false);
      flash("Homepage banner published live on happigo.in!");
    }
  };

  const navItems: { key: AdminTab; label: string; icon: any; badge?: number }[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "venues", label: "Venues", icon: Building2, badge: venues.length },
    { key: "promotions", label: "Banners & Promos", icon: Megaphone, badge: stats.pendingPromos || promotions.length },
    { key: "bookings", label: "Bookings", icon: CalendarCheck, badge: bookings.length },
    { key: "users", label: "Users & Roles", icon: Users, badge: users.length },
    { key: "tickets", label: "Support", icon: MessageSquare, badge: stats.openTickets },
    { key: "audit", label: "Audit Logs", icon: FileText },
  ];

  const filteredVenues = venues.filter(
    (v) =>
      v.name.toLowerCase().includes(venueSearch.toLowerCase()) ||
      v.locality.toLowerCase().includes(venueSearch.toLowerCase())
  );

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.role.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Heading + Primary Quick Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#222222] tracking-tight">
            Happigo Command Center
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
            Full control over Vijayawada venues, paid homepage banners, bookings, users &amp; support.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setTab("venues");
              setShowAddVenue(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6A00] hover:bg-[#E65100] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Live Venue</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("promotions");
              setShowAddBanner(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF6A00] bg-white hover:bg-orange-50 px-4 py-2.5 text-xs font-bold text-[#FF6A00] transition cursor-pointer"
          >
            <Megaphone className="h-4 w-4" />
            <span>Publish Homepage Banner</span>
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs font-semibold text-[#111111] flex items-center justify-between">
          <span>{toastMsg}</span>
          <button type="button" onClick={() => setToastMsg(null)} className="text-zinc-500 hover:text-black cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-zinc-200 pb-2.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                active
                  ? "bg-[#FF6A00] text-white shadow-xs"
                  : "bg-white border border-zinc-200 text-zinc-600 hover:border-orange-300 hover:text-[#FF6A00]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    active ? "bg-white text-[#FF6A00]" : "bg-orange-100 text-[#FF6A00]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>Live Venues</span>
                <Building2 className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#222222]">{stats.verifiedVenues}</p>
              <p className="mt-1 text-[11px] text-zinc-500">{stats.pendingVenues} awaiting review</p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>Total Users</span>
                <Users className="h-4 w-4 text-[#FF6A00]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#222222]">{users.length}</p>
              <p className="mt-1 text-[11px] text-zinc-500">{stats.customers} customers</p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>Ad Banner Revenue</span>
                <Megaphone className="h-4 w-4 text-[#FF6A00]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#222222]">
                {formatInrFromPaise(stats.approvedPromoRevenuePaise)}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">{stats.pendingPromos} pending approval</p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>Booking GMV</span>
                <Banknote className="h-4 w-4 text-purple-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#222222]">{formatInrFromPaise(stats.gmvPaise)}</p>
              <p className="mt-1 text-[11px] text-zinc-500">{bookings.length} total bookings</p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>Platform Commission</span>
                <Percent className="h-4 w-4 text-[#FF6A00]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#222222]">
                {formatInrFromPaise(stats.commissionPaise)}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">{stats.openTickets} open support tickets</p>
            </div>
          </div>

          {/* Quick Control Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <button
              type="button"
              onClick={() => {
                setTab("venues");
                setShowAddVenue(true);
              }}
              className="rounded-2xl border border-zinc-200 bg-white p-5 text-left hover:border-[#FF6A00] hover:shadow-sm transition cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-[#FF6A00]">
                <Plus className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#222222]">Add Your First Vijayawada Venue</h3>
              <p className="mt-1 text-xs text-zinc-500">
                Publish a 4K Private Theatre, Rooftop Deck, or Party Hall directly to happigo.in with instant slots.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setTab("users")}
              className="rounded-2xl border border-zinc-200 bg-white p-5 text-left hover:border-[#FF6A00] hover:shadow-sm transition cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-[#FF6A00]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#222222]">Manage Users &amp; Promote Admins</h3>
              <p className="mt-1 text-xs text-zinc-500">
                View all {users.length} accounts, promote your own Gmail to Admin, or grant Venue Partner access.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setTab("promotions")}
              className="rounded-2xl border border-zinc-200 bg-white p-5 text-left hover:border-[#FF6A00] hover:shadow-sm transition cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-[#FF6A00]">
                <Megaphone className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#222222]">Homepage Banners &amp; Paid Promos</h3>
              <p className="mt-1 text-xs text-zinc-500">
                Approve paid partner banner requests or launch official Happigo hero slides in 1 click.
              </p>
            </button>
          </div>

          {/* Fast2SMS Official WhatsApp & SMS Live Test Card */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-[#FF6A00]" />
                  <h3 className="text-sm font-bold text-[#222222]">
                    WhatsApp &amp; SMS Delivery Tester (Fast2SMS)
                  </h3>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    Templates #50012 &amp; #50013 Wired
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  Test live WhatsApp Booking Tickets (+91 88856 40260) or SMS OTPs to any 10-digit Indian mobile number.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="tel"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value.replace(/[^\d+]/g, "").slice(0, 13))}
                  placeholder="10-digit mobile (e.g. 9848012345)"
                  className="h-9 w-56 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs text-[#222222] outline-none focus:border-[#FF6A00] focus:bg-white"
                />
                {(
                  [
                    { key: "WHATSAPP_BOOKING", label: "Test Customer WA" },
                    { key: "WHATSAPP_PARTNER", label: "Test Partner WA" },
                    { key: "SMS_OTP", label: "Test SMS OTP" },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.key}
                    type="button"
                    disabled={busyId === `test-${btn.key}` || testPhone.replace(/\D/g, "").length < 10}
                    onClick={async () => {
                      setTestResult(null);
                      const res = await callAdminApi(
                        { action: "TEST_MESSAGING", channel: btn.key, phone: testPhone },
                        `test-${btn.key}`
                      );
                      const r = res?.data?.result ?? res?.result;
                      if (r?.ok) {
                        const msg = `Sent! ${r.message || "Delivered"}${r.requestId ? ` (Ref: ${r.requestId})` : ""}`;
                        setTestResult({ ok: true, text: msg });
                        flash(msg);
                      } else if (r) {
                        setTestResult({ ok: false, text: r.error || "Fast2SMS rejected the test message." });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6A00] hover:bg-[#E65100] disabled:opacity-50 px-3 py-2 text-xs font-bold text-white transition cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{busyId === `test-${btn.key}` ? "Sending..." : btn.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {testResult && (
              <div
                className={`mt-3 rounded-lg border px-3.5 py-2 text-xs font-medium ${
                  testResult.ok
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-amber-200 bg-amber-50 text-amber-900"
                }`}
              >
                {testResult.text}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: VENUES MANAGEMENT */}
      {tab === "venues" && (
        <div className="space-y-5">
          {showAddVenue && (
            <form
              onSubmit={handleCreateVenue}
              className="rounded-2xl border border-orange-200 bg-white p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <div>
                  <h2 className="text-base font-bold text-[#222222]">Add &amp; Publish New Venue</h2>
                  <p className="text-xs text-zinc-500">
                    Automatically creates a bookable Main Suite, 9 AM–11 PM hours, and a 3-hour package live on happigo.in.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddVenue(false)}
                  className="text-zinc-400 hover:text-zinc-800 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Venue Name *</label>
                  <input
                    type="text"
                    required
                    value={vName}
                    onChange={(e) => setVName(e.target.value)}
                    placeholder="e.g. Benz Circle 4K Atmos Lounge"
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Category *</label>
                  <select
                    value={vType}
                    onChange={(e) => setVType(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                  >
                    <option value="PRIVATE_THEATRE">Private 4K Theatre</option>
                    <option value="PARTY_HALL">Party &amp; Banquet Hall</option>
                    <option value="BIRTHDAY_VENUE">Birthday Lounge</option>
                    <option value="CELEBRATION_SPACE">Rooftop / Celebration Space</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Vijayawada Hub *</label>
                  <select
                    value={vLocality}
                    onChange={(e) => setVLocality(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                  >
                    <option>Benz Circle</option>
                    <option>Moghalrajpuram</option>
                    <option>Labbipet</option>
                    <option>Governorpet</option>
                    <option>Auto Nagar</option>
                    <option>Kanuru</option>
                    <option>Krishnalanka</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Full Address *</label>
                  <input
                    type="text"
                    required
                    value={vAddress}
                    onChange={(e) => setVAddress(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Starting Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={vPrice}
                    onChange={(e) => setVPrice(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Min Guests</label>
                    <input
                      type="number"
                      min={1}
                      value={vMinCap}
                      onChange={(e) => setVMinCap(Number(e.target.value))}
                      className="w-full rounded-lg border border-zinc-200 px-2.5 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">Max Guests</label>
                    <input
                      type="number"
                      min={2}
                      value={vMaxCap}
                      onChange={(e) => setVMaxCap(Number(e.target.value))}
                      className="w-full rounded-lg border border-zinc-200 px-2.5 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Description *</label>
                <textarea
                  required
                  rows={2}
                  value={vDesc}
                  onChange={(e) => setVDesc(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">Cover Photo</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-2">
                  {BANNER_PRESET_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setVImage(img.url)}
                      className={`relative aspect-[4/3] overflow-hidden rounded-lg border-2 cursor-pointer ${
                        vImage === img.url ? "border-[#FF6A00]" : "border-transparent opacity-75"
                      }`}
                    >
                      <Image src={img.url} alt={img.label} fill sizes="100px" className="object-cover" />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={vImage}
                  onChange={(e) => setVImage(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs focus:border-[#FF6A00] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vFeatured}
                    onChange={(e) => setVFeatured(e.target.checked)}
                    className="rounded accent-[#FF6A00]"
                  />
                  Pin as Featured on Recommended Spaces
                </label>

                <button
                  type="submit"
                  disabled={busyId === "create-venue"}
                  className="rounded-lg bg-[#FF6A00] hover:bg-[#E65100] px-5 py-2.5 text-xs font-bold text-white transition cursor-pointer disabled:opacity-60"
                >
                  {busyId === "create-venue" ? "Publishing..." : "Publish Venue Live"}
                </button>
              </div>
            </form>
          )}

          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-bold text-[#222222]">
                All Vijayawada Venues ({filteredVenues.length})
              </h2>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                  <input
                    type="text"
                    value={venueSearch}
                    onChange={(e) => setVenueSearch(e.target.value)}
                    placeholder="Search venues..."
                    className="rounded-lg border border-zinc-200 pl-8 pr-3 py-1.5 text-xs focus:border-[#FF6A00] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddVenue((p) => !p)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#FF6A00] hover:bg-[#E65100] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Venue
                </button>
              </div>
            </div>

            {filteredVenues.length === 0 ? (
              <p className="text-sm text-zinc-500 py-6 text-center">
                No venues in Supabase yet. Click <strong>Add Venue</strong> above to publish your first real Vijayawada space!
              </p>
            ) : (
              <div className="divide-y divide-zinc-100">
                {filteredVenues.map((v) => (
                  <div
                    key={v.id}
                    className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                        <Image src={v.primaryImage} alt={v.name} fill sizes="80px" className="object-cover" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[#222222]">{v.name}</span>
                          <StatusBadge status={v.status} />
                          {v.isFeatured && (
                            <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#FF6A00]">
                              FEATURED
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          {v.locality} · {v.venueType.replaceAll("_", " ")} · From{" "}
                          <strong className="text-[#222222]">{formatInrFromPaise(v.startingPricePaise)}</strong> ·{" "}
                          {v.minCapacity}–{v.maxCapacity} guests · {v.bookingsCount} bookings
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          Owner: {v.ownerName} ({v.ownerEmail})
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <a
                        href={`https://happigo.in/venue/${v.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:border-[#FF6A00] hover:text-[#FF6A00]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> View
                      </a>

                      {v.status !== "APPROVED" ? (
                        <button
                          type="button"
                          disabled={busyId === v.id}
                          onClick={() =>
                            callAdminApi(
                              { action: "UPDATE_VENUE_STATUS", venueId: v.id, status: "APPROVED" },
                              v.id
                            ).then((r) => r && flash(`${v.name} approved & live!`))
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === v.id}
                          onClick={() =>
                            callAdminApi(
                              { action: "UPDATE_VENUE_STATUS", venueId: v.id, status: "SUSPENDED" },
                              v.id
                            ).then((r) => r && flash(`${v.name} suspended.`))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
                        >
                          Suspend
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={busyId === v.id}
                        onClick={() =>
                          callAdminApi(
                            { action: "TOGGLE_VENUE_FEATURED", venueId: v.id, isFeatured: !v.isFeatured },
                            v.id
                          ).then((r) => r && flash(`Updated Featured status for ${v.name}.`))
                        }
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                          v.isFeatured
                            ? "border-[#FF6A00] bg-orange-50 text-[#FF6A00]"
                            : "border-zinc-200 text-zinc-600 hover:border-[#FF6A00]"
                        }`}
                      >
                        <Star className="h-3.5 w-3.5" /> {v.isFeatured ? "Unfeature" : "Feature"}
                      </button>

                      <button
                        type="button"
                        disabled={busyId === v.id}
                        onClick={() => {
                          if (!window.confirm(`Delete "${v.name}" permanently?`)) return;
                          callAdminApi({ action: "DELETE_VENUE", venueId: v.id }, v.id).then(
                            (r) => r && flash(`Deleted ${v.name}.`)
                          );
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 text-xs font-semibold text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: BANNERS & PAID PROMOTIONS */}
      {tab === "promotions" && (
        <div className="space-y-5">
          {showAddBanner && (
            <form
              onSubmit={handleCreateBanner}
              className="rounded-2xl border border-orange-200 bg-white p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <h2 className="text-base font-bold text-[#222222]">
                  Publish Live Homepage Banner / Boost
                </h2>
                <button type="button" onClick={() => setShowAddBanner(false)} className="text-zinc-400 cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {venues.length === 0 ? (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  Add at least one venue in the <strong>Venues</strong> tab first so the banner links to a live venue page.
                </p>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">Venue *</label>
                      <select
                        value={bVenueId || venues[0]?.id}
                        onChange={(e) => setBVenueId(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                      >
                        {venues.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name} ({v.locality})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">Placement</label>
                      <select
                        value={bPlacement}
                        onChange={(e) => setBPlacement(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                      >
                        <option value="HERO_BANNER">Top Scrolling Hero Banner</option>
                        <option value="RECOMMENDED_BOOST">Recommended Top-Pin</option>
                        <option value="PREMIERE_SPOTLIGHT">Premiere Spaces Spotlight</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Days</label>
                        <input
                          type="number"
                          min={1}
                          max={365}
                          value={bDays}
                          onChange={(e) => setBDays(Number(e.target.value))}
                          className="w-full rounded-lg border border-zinc-200 px-2.5 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 mb-1">Fee (₹)</label>
                        <input
                          type="number"
                          min={0}
                          value={bPrice}
                          onChange={(e) => setBPrice(Number(e.target.value))}
                          className="w-full rounded-lg border border-zinc-200 px-2.5 py-2 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">Tag</label>
                      <input
                        type="text"
                        required
                        value={bTag}
                        onChange={(e) => setBTag(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">Headline *</label>
                      <input
                        type="text"
                        required
                        value={bHeadline}
                        onChange={(e) => setBHeadline(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">Offer Subline *</label>
                      <input
                        type="text"
                        required
                        value={bOffer}
                        onChange={(e) => setBOffer(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busyId === "create-banner"}
                      className="rounded-lg bg-[#FF6A00] hover:bg-[#E65100] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
                    >
                      {busyId === "create-banner" ? "Publishing..." : "Publish Banner Live Now"}
                    </button>
                  </div>
                </>
              )}
            </form>
          )}

          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-bold text-[#222222]">
                Paid Promotions &amp; Banner Approvals ({promotions.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowAddBanner((p) => !p)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#FF6A00] hover:bg-[#E65100] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> New Banner
              </button>
            </div>

            {promotions.length === 0 ? (
              <p className="text-sm text-zinc-500 py-6 text-center">
                No promotions yet. Partners submit paid requests from <strong>venue.happigo.in/promotions</strong>, or click <strong>New Banner</strong> above.
              </p>
            ) : (
              <div className="divide-y divide-zinc-100">
                {promotions.map((p) => (
                  <div
                    key={p.id}
                    className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                        <Image src={p.imageUrl} alt={p.headline} fill sizes="112px" className="object-cover" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[#222222]">{p.headline}</span>
                          <Badge tone={p.status === "APPROVED" ? "ok" : p.status === "REJECTED" ? "hot" : "warn"}>
                            {p.status.replaceAll("_", " ")}
                          </Badge>
                          <span className="rounded bg-orange-50 border border-orange-200 px-2 py-0.5 text-[10px] font-bold text-[#FF6A00]">
                            {p.placement.replaceAll("_", " ")}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 mt-1">
                          {p.venueName} ({p.venueLocality}) · Partner: {p.ownerName}
                        </p>
                        <p className="text-xs text-zinc-700 mt-0.5">
                          <strong>
                            {p.billingMode === "COMMISSION_BOOST"
                              ? `₹0 (+${p.extraCommissionPct}% comm.)`
                              : formatInrFromPaise(p.pricePaise)}
                          </strong>{" "}
                          · {p.durationDays}d{p.paymentRef ? ` · Ref: ${p.paymentRef}` : ""} ·{" "}
                          <span className="inline-flex items-center gap-1 font-medium">
                            <MousePointerClick className="h-3 w-3 text-[#FF6A00]" />
                            {p.clicks} clicks
                          </span>
                        </p>
                      </div>
                    </div>

                    <AdminPromotionActions promotionId={p.id} status={p.status} venueName={p.venueName} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: BOOKINGS */}
      {tab === "bookings" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-[#222222] mb-4">
            All Platform Bookings ({bookings.length})
          </h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-zinc-500 py-6 text-center">
              No customer bookings recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-zinc-100">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#222222]">{b.venueName}</span>
                      <StatusBadge status={b.status} />
                      <span className="font-mono text-zinc-400">#{b.publicId}</span>
                    </div>
                    <p className="text-zinc-600 mt-0.5">
                      Customer: <strong>{b.customerName}</strong> ({b.customerEmail} · {b.customerPhone}) ·{" "}
                      {b.guestCount} guests
                    </p>
                    <p className="text-zinc-500 mt-0.5">
                      Slot: {new Date(b.startsAt).toLocaleString("en-IN")} · Total:{" "}
                      <strong>{formatInrFromPaise(b.totalAmountPaise)}</strong> · Paid:{" "}
                      <strong className="text-emerald-700">{formatInrFromPaise(b.paidAmountPaise)}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {b.customerPhone && (
                      <button
                        type="button"
                        disabled={busyId === `wa-${b.id}`}
                        onClick={async () => {
                          const res = await callAdminApi(
                            { action: "RESEND_BOOKING_WHATSAPP", bookingId: b.id },
                            `wa-${b.id}`
                          );
                          const r = res?.data?.result ?? res?.result;
                          if (r?.ok) {
                            flash(`WhatsApp ticket sent to ${b.customerPhone}!`);
                          } else {
                            flash(`WhatsApp error: ${r?.error || "Could not send"}`);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 cursor-pointer"
                      >
                        <Send className="h-3 w-3" />
                        <span>{busyId === `wa-${b.id}` ? "Sending..." : "WhatsApp Ticket"}</span>
                      </button>
                    )}
                    {b.status !== "CONFIRMED" && (
                      <button
                        type="button"
                        onClick={() =>
                          callAdminApi(
                            { action: "UPDATE_BOOKING_STATUS", bookingId: b.id, status: "CONFIRMED" },
                            b.id
                          ).then((r) => r && flash(`Booking #${b.publicId} confirmed.`))
                        }
                        className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        Confirm
                      </button>
                    )}
                    {b.status !== "COMPLETED" && (
                      <button
                        type="button"
                        onClick={() =>
                          callAdminApi(
                            { action: "UPDATE_BOOKING_STATUS", bookingId: b.id, status: "COMPLETED" },
                            b.id
                          ).then((r) => r && flash(`Booking #${b.publicId} marked completed.`))
                        }
                        className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-[#FF6A00] cursor-pointer"
                      >
                        Complete
                      </button>
                    )}
                    {b.status !== "CANCELLED" && (
                      <button
                        type="button"
                        onClick={() =>
                          callAdminApi(
                            { action: "UPDATE_BOOKING_STATUS", bookingId: b.id, status: "CANCELLED" },
                            b.id
                          ).then((r) => r && flash(`Booking #${b.publicId} cancelled.`))
                        }
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: USERS & ROLES */}
      {tab === "users" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-bold text-[#222222]">
              Users &amp; Role Permissions ({filteredUsers.length})
            </h2>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search name, email or role..."
                className="rounded-lg border border-zinc-200 pl-8 pr-3 py-1.5 text-xs focus:border-[#FF6A00] focus:outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-zinc-100">
            {filteredUsers.map((u) => (
              <div
                key={u.id}
                className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-[#222222]">{u.name}</span>
                    {u.verified && (
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.2 text-[10px] font-semibold text-emerald-700">
                        Verified
                      </span>
                    )}
                    {u.status === "SUSPENDED" && (
                      <span className="rounded-full bg-red-100 px-2 py-0.2 text-[10px] font-bold text-red-700">
                        SUSPENDED
                      </span>
                    )}
                  </div>
                  <p className="text-zinc-500 mt-0.5">
                    {u.email} {u.phone ? `· ${u.phone}` : ""} · Joined{" "}
                    {new Date(u.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={u.role}
                    disabled={busyId === u.id || u.id === currentAdminId}
                    onChange={(e) =>
                      callAdminApi(
                        { action: "UPDATE_USER_ROLE", userId: u.id, role: e.target.value },
                        u.id
                      ).then((r) => r && flash(`Updated ${u.name}'s role to ${e.target.value}.`))
                    }
                    className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-semibold text-[#222222] focus:border-[#FF6A00] focus:outline-none disabled:opacity-60"
                  >
                    <option value="CUSTOMER">CUSTOMER</option>
                    <option value="VENUE_OWNER">VENUE_OWNER</option>
                    <option value="VENUE_STAFF">VENUE_STAFF</option>
                    <option value="PLATFORM_ADMIN">PLATFORM_ADMIN</option>
                  </select>

                  {u.id !== currentAdminId && (
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() =>
                        callAdminApi(
                          {
                            action: "UPDATE_USER_STATUS",
                            userId: u.id,
                            status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
                          },
                          u.id
                        ).then((r) =>
                          r &&
                          flash(
                            `${u.name} ${u.status === "ACTIVE" ? "suspended" : "reactivated"}.`
                          )
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                        u.status === "ACTIVE"
                          ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      <Ban className="h-3 w-3" />
                      <span>{u.status === "ACTIVE" ? "Suspend" : "Activate"}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: CUSTOMER SUPPORT TICKETS */}
      {tab === "tickets" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-[#222222] mb-4">
            Customer Support Tickets ({tickets.length})
          </h2>
          {tickets.length === 0 ? (
            <p className="text-sm text-zinc-500 py-6 text-center">
              No support tickets submitted yet.
            </p>
          ) : (
            <div className="divide-y divide-zinc-100">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="py-4 flex flex-col md:flex-row md:items-start justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#222222]">{t.subject}</span>
                      <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#FF6A00]">
                        {t.status}
                      </span>
                    </div>
                    <p className="text-zinc-600 mt-1 max-w-2xl">{t.body}</p>
                    <p className="text-zinc-400 mt-1">
                      From: {t.customerName} ({t.customerEmail}) ·{" "}
                      {new Date(t.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {t.status !== "RESOLVED" && (
                      <button
                        type="button"
                        onClick={() =>
                          callAdminApi(
                            { action: "UPDATE_TICKET_STATUS", ticketId: t.id, status: "RESOLVED" },
                            t.id
                          ).then((r) => r && flash("Ticket marked resolved."))
                        }
                        className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        Mark Resolved
                      </button>
                    )}
                    {t.status !== "CLOSED" && (
                      <button
                        type="button"
                        onClick={() =>
                          callAdminApi(
                            { action: "UPDATE_TICKET_STATUS", ticketId: t.id, status: "CLOSED" },
                            t.id
                          ).then((r) => r && flash("Ticket closed."))
                        }
                        className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 cursor-pointer"
                      >
                        Close
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: AUDIT LOGS */}
      {tab === "audit" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-[#222222] mb-4">
            Recent Security &amp; Admin Audit Logs ({auditLogs.length})
          </h2>
          {auditLogs.length === 0 ? (
            <p className="text-sm text-zinc-500 py-6 text-center">No audit events recorded yet.</p>
          ) : (
            <div className="divide-y divide-zinc-100 text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-mono font-bold text-[#FF6A00]">{log.action}</span>
                    <span className="text-zinc-500 ml-2">
                      {log.entityType} ({log.entityId.slice(0, 10)}...)
                    </span>
                    {log.actorEmail && (
                      <span className="text-zinc-400 ml-2">by {log.actorEmail}</span>
                    )}
                  </div>
                  <span className="text-zinc-400 shrink-0">
                    {new Date(log.createdAt).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
