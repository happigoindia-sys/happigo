"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AccountProfileClient } from "./account-profile-client";
import { StatusBadge } from "@/components/ui/primitives";
import { formatInrFromPaise } from "@/lib/utils";
import {
  getWishlist,
  removeWishlistItem,
  subscribeWishlist,
  type WishlistItem,
} from "@/lib/wishlist";
import {
  Bell,
  ShoppingBag,
  Heart,
  Ticket,
  CreditCard,
  MessageSquare,
  Settings,
  Gift,
  HeartHandshake,
  Calendar,
  Clock,
  Users,
  MapPin,
  CalendarX,
  Check,
  Copy,
  Trash2,
  Phone,
  ShieldCheck,
  Send,
  CheckCheck,
} from "lucide-react";

export type AccountTabKey =
  | "bookings"
  | "notifications"
  | "wishlist"
  | "passes"
  | "offers"
  | "support"
  | "settings"
  | "profile"
  | "rewards"
  | "care";

export interface SerializedBooking {
  id: string;
  publicId: string;
  status: string;
  startsAt: string;
  guestCount: number;
  occasion: string | null;
  totalAmountPaise: number;
  paidAmountPaise: number;
  venueName: string;
  venueSlug: string;
  venueLocality: string;
  spaceName: string | null;
}

export interface SerializedNotification {
  id: string;
  title: string;
  body: string;
  type: string;
  status: string;
  createdAt: string;
}

export interface SerializedTicket {
  id: string;
  subject: string;
  body: string;
  status: string;
  createdAt: string;
}

interface AccountHubProps {
  initialTab: string;
  profile: {
    name: string;
    email: string;
    phone: string;
    imageUrl: string | null;
    isVerified: boolean;
    needsSetup: boolean;
  };
  bookings: SerializedBooking[];
  initialNotifications: SerializedNotification[];
  initialTickets: SerializedTicket[];
}

const HAPPIGO_OFFERS = [
  {
    code: "HAPPIGO500",
    title: "Flat ₹500 OFF on First 4K Private Theatre",
    desc: "Valid on 2-hour & 3-hour Dolby Atmos private theatre bookings across Benz Circle & Moghalrajpuram.",
    tag: "NEW USER",
  },
  {
    code: "BIRTHDAY300",
    title: "₹300 OFF Birthday Cake & Balloon Decor",
    desc: "Apply on any Birthday Lounge or Party Hall booking with custom celebration setup.",
    tag: "BIRTHDAYS",
  },
  {
    code: "COUPLE200",
    title: "₹200 OFF Private Couple Anniversary Suites",
    desc: "Includes complimentary candle lantern & custom slideshow setup.",
    tag: "COUPLE VIP",
  },
  {
    code: "ROOFTOP15",
    title: "15% OFF Weekday Sunset Rooftop Decks",
    desc: "Valid Monday to Thursday for evening group celebrations in Vijayawada.",
    tag: "ROOFTOPS",
  },
];

const REWARD_CARDS = [
  {
    id: "reward-first-theatre",
    title: "₹500 Private Theatre Voucher",
    subtitle: "Unlock on your first 4K Dolby Atmos screening",
    code: "HAPPIGO500",
  },
  {
    id: "reward-free-cake",
    title: "Complimentary Celebration Decor Add-on",
    subtitle: "Free LED Happy Birthday / Anniversary neon sign",
    code: "FREELEDVJA",
  },
  {
    id: "reward-vip-priority",
    title: "Zero-Fee Reschedule Pass",
    subtitle: "Reschedule your celebration slot up to 12 hours prior",
    code: "FLEXIPASS",
  },
];

const NAV_TABS: { key: AccountTabKey; label: string; icon: any }[] = [
  { key: "bookings", label: "Your Bookings", icon: ShoppingBag },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "wishlist", label: "Wishlist", icon: Heart },
  { key: "passes", label: "Passes", icon: Ticket },
  { key: "offers", label: "Offers", icon: CreditCard },
  { key: "rewards", label: "Rewards", icon: Gift },
  { key: "support", label: "Help & Support", icon: MessageSquare },
  { key: "settings", label: "Settings", icon: Settings },
  { key: "care", label: "Happigo Care", icon: HeartHandshake },
];

export function AccountHub({
  initialTab,
  profile,
  bookings,
  initialNotifications,
  initialTickets,
}: AccountHubProps) {
  const router = useRouter();
  const normalizedInitial: AccountTabKey =
    initialTab === "profile"
      ? "settings"
      : NAV_TABS.some((t) => t.key === initialTab)
        ? (initialTab as AccountTabKey)
        : "bookings";

  const [activeTab, setActiveTab] = useState<AccountTabKey>(normalizedInitial);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [markingRead, setMarkingRead] = useState(false);

  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [unlockedRewards, setUnlockedRewards] = useState<Record<string, boolean>>({});

  // Support ticket state
  const [tickets, setTickets] = useState<SerializedTicket[]>(initialTickets);
  const [subject, setSubject] = useState("");
  const [ticketBody, setTicketBody] = useState("");
  const [ticketBusy, setTicketBusy] = useState(false);
  const [ticketMsg, setTicketMsg] = useState<string | null>(null);

  // Preferred Vijayawada hub setting
  const [preferredHub, setPreferredHub] = useState("Benz Circle");
  const [hubSaved, setHubSaved] = useState(false);

  useEffect(() => {
    const nextTab: AccountTabKey =
      initialTab === "profile"
        ? "settings"
        : NAV_TABS.some((t) => t.key === initialTab)
          ? (initialTab as AccountTabKey)
          : "bookings";
    setActiveTab(nextTab);
  }, [initialTab]);

  useEffect(() => {
    setWishlist(getWishlist());
    try {
      const savedHub = window.localStorage.getItem("happigo_preferred_hub");
      if (savedHub) setPreferredHub(savedHub);
      const savedRewards = window.localStorage.getItem("happigo_unlocked_rewards");
      if (savedRewards) setUnlockedRewards(JSON.parse(savedRewards));
    } catch {
      // ignore
    }
    return subscribeWishlist(setWishlist);
  }, []);

  const switchTab = (tab: AccountTabKey) => {
    setActiveTab(tab);
    router.replace(`/account?tab=${tab}`, { scroll: false });
  };

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const unlockReward = (id: string) => {
    const next = { ...unlockedRewards, [id]: true };
    setUnlockedRewards(next);
    try {
      window.localStorage.setItem("happigo_unlocked_rewards", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    setMarkingRead(true);
    try {
      await fetch("/api/account/notifications", { method: "PATCH" });
      setNotifications((prev) => prev.map((n) => ({ ...n, status: "READ" })));
      router.refresh();
    } finally {
      setMarkingRead(false);
    }
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketBusy(true);
    setTicketMsg(null);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: subject.trim(), body: ticketBody.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || "Please enter a subject (4+ chars) and details (10+ chars).");
      }
      const created = data.data?.ticket ?? data.ticket;
      if (created) {
        setTickets((prev) => [
          {
            id: created.id,
            subject: created.subject,
            body: created.body,
            status: created.status,
            createdAt: created.createdAt || new Date().toISOString(),
          },
          ...prev,
        ]);
      }
      setSubject("");
      setTicketBody("");
      setTicketMsg("Support request submitted! Our Vijayawada team will reply shortly.");
    } catch (err: any) {
      setTicketMsg(err.message || "Could not submit ticket.");
    } finally {
      setTicketBusy(false);
    }
  };

  const savePreferredHub = (val: string) => {
    setPreferredHub(val);
    try {
      window.localStorage.setItem("happigo_preferred_hub", val);
    } catch {
      // ignore
    }
    setHubSaved(true);
    setTimeout(() => setHubSaved(false), 2000);
  };

  const activePasses = bookings.filter(
    (b) => b.status === "CONFIRMED" || b.status === "HELD"
  );
  const unreadCount = notifications.filter((n) => n.status !== "READ").length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      {/* Top Clean Customer Profile Card (always visible, or expanded for first-time setup) */}
      <AccountProfileClient
        initialName={profile.name}
        email={profile.email}
        initialPhone={profile.phone}
        imageUrl={profile.imageUrl}
        isVerified={profile.isVerified}
        needsSetup={profile.needsSetup}
      />

      {/* Horizontal Tab Strip matching Drawer Sections */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-zinc-200 pb-2">
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => switchTab(tab.key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                isActive
                  ? "bg-[#FF6A00] text-white shadow-xs"
                  : "bg-white border border-zinc-200 text-zinc-600 hover:border-orange-300 hover:text-[#FF6A00]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              {tab.key === "notifications" && unreadCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    isActive ? "bg-white text-[#FF6A00]" : "bg-[#FF6A00] text-white"
                  }`}
                >
                  {unreadCount}
                </span>
              )}
              {tab.key === "wishlist" && wishlist.length > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    isActive ? "bg-white text-[#FF6A00]" : "bg-zinc-100 text-zinc-700"
                  }`}
                >
                  {wishlist.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: YOUR BOOKINGS */}
      {activeTab === "bookings" && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#222222]">
              Your Bookings &amp; Purchases ({bookings.length})
            </h2>
            <Link
              href="/venues/vijayawada"
              className="text-xs font-semibold text-[#FF6A00] hover:underline"
            >
              Explore Spaces →
            </Link>
          </div>

          {bookings.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center shadow-xs">
              <CalendarX className="mx-auto h-10 w-10 text-zinc-400" />
              <h3 className="mt-3 text-lg font-bold text-[#222222]">No bookings yet</h3>
              <p className="mt-1 text-sm text-zinc-500 max-w-md mx-auto">
                Reserve private 4K theatres, rooftop decks, and celebration halls across Vijayawada with instant 15-minute slot lock.
              </p>
              <Link
                href="/venues/vijayawada"
                className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#FF6A00] hover:bg-[#E65100] px-6 py-2.5 text-sm font-bold text-white transition"
              >
                Browse Spaces
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs hover:border-orange-300 transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-3">
                    <div>
                      <Link
                        href={`/venue/${b.venueSlug}`}
                        className="font-bold text-lg text-[#222222] hover:text-[#FF6A00] transition"
                      >
                        {b.venueName}
                      </Link>
                      <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3.5 w-3.5 text-[#FF6A00]" /> {b.venueLocality}, Vijayawada
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={b.status} />
                      <span className="font-mono text-xs text-zinc-500">ID: {b.publicId}</span>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs text-zinc-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#FF6A00]" />
                      <div>
                        <span className="text-zinc-400 block text-[11px]">Event Date</span>
                        <span className="font-medium text-zinc-900">
                          {new Date(b.startsAt).toLocaleDateString("en-IN", {
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-[#FF6A00]" />
                      <div>
                        <span className="text-zinc-400 block text-[11px]">Time</span>
                        <span className="font-medium text-zinc-900">
                          {new Date(b.startsAt).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-[#FF6A00]" />
                      <div>
                        <span className="text-zinc-400 block text-[11px]">Guests &amp; Occasion</span>
                        <span className="font-medium text-zinc-900">
                          {b.guestCount} guests · {b.occasion || "Celebration"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between border-t border-zinc-100 pt-3 text-xs">
                    <div>
                      <span className="text-zinc-500">Total: </span>
                      <span className="font-semibold text-zinc-900">
                        {formatInrFromPaise(b.totalAmountPaise)}
                      </span>
                      <span className="text-zinc-500 ml-3">Paid: </span>
                      <span className="font-semibold text-emerald-700">
                        {formatInrFromPaise(b.paidAmountPaise)}
                      </span>
                    </div>
                    <Link
                      href={`/venue/${b.venueSlug}`}
                      className="text-[#FF6A00] font-semibold hover:underline"
                    >
                      View Space Details →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: NOTIFICATIONS */}
      {activeTab === "notifications" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#222222]">Notifications</h2>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                disabled={markingRead}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6A00] hover:underline cursor-pointer disabled:opacity-50"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>{markingRead ? "Updating..." : "Mark all as read"}</span>
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="py-10 text-center">
              <Bell className="mx-auto h-9 w-9 text-zinc-300" />
              <p className="mt-2 text-sm font-semibold text-zinc-700">You&apos;re all caught up!</p>
              <p className="text-xs text-zinc-500 mt-1">
                Booking confirmations, slot reminders, and Vijayawada celebration offers will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`py-3.5 flex items-start justify-between gap-4 ${
                    n.status !== "READ" ? "bg-orange-50/40 -mx-3 px-3 rounded-lg" : ""
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[#222222]">{n.title}</p>
                    <p className="text-xs text-zinc-600 mt-0.5">{n.body}</p>
                  </div>
                  <span className="text-[11px] text-zinc-400 shrink-0">
                    {new Date(n.createdAt).toLocaleDateString("en-IN", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: YOUR WISHLIST */}
      {activeTab === "wishlist" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#222222]">
              Your Wishlist ({wishlist.length})
            </h2>
            <Link href="/" className="text-xs font-semibold text-[#FF6A00] hover:underline">
              Discover More Spaces →
            </Link>
          </div>

          {wishlist.length === 0 ? (
            <div className="py-10 text-center">
              <Heart className="mx-auto h-9 w-9 text-zinc-300" />
              <p className="mt-2 text-sm font-semibold text-zinc-700">No saved spaces yet</p>
              <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
                Tap the heart icon on any 4K private theatre, rooftop deck, or party hall to save it here for quick booking.
              </p>
              <Link
                href="/"
                className="mt-4 inline-flex rounded-lg bg-[#FF6A00] hover:bg-[#E65100] px-5 py-2 text-xs font-bold text-white transition"
              >
                Explore Recommended Spaces
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {wishlist.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-xl border border-zinc-200 bg-white flex flex-col"
                >
                  <div className="relative h-40 w-full bg-zinc-100">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="300px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setWishlist(removeWishlistItem(item.id))}
                      aria-label={`Remove ${item.name}`}
                      className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-red-600 hover:bg-red-600 hover:text-white shadow-xs transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-[#222222]">{item.name}</h3>
                      <p className="text-xs text-zinc-500 mt-0.5">{item.subtitle}</p>
                      <p className="text-xs font-bold text-[#FF6A00] mt-1">{item.price}</p>
                    </div>
                    <Link
                      href={item.href}
                      className="mt-3 block w-full rounded-lg bg-[#FF6A00] hover:bg-[#E65100] py-2 text-center text-xs font-bold text-white transition"
                    >
                      Book Slot
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CELEBRATION PASSES */}
      {activeTab === "passes" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-[#222222] mb-4">
            Active Celebration Passes ({activePasses.length})
          </h2>
          {activePasses.length === 0 ? (
            <div className="py-10 text-center">
              <Ticket className="mx-auto h-9 w-9 text-zinc-300" />
              <p className="mt-2 text-sm font-semibold text-zinc-700">No active entry passes</p>
              <p className="text-xs text-zinc-500 mt-1">
                Confirmed bookings automatically generate your digital Happigo Entry Pass &amp; WhatsApp ticket here.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {activePasses.map((pass) => (
                <div
                  key={pass.id}
                  className="rounded-2xl border-2 border-dashed border-orange-300 bg-gradient-to-br from-orange-50/80 to-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-[#FF6A00] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      HAPPIGO ENTRY PASS
                    </span>
                    <span className="font-mono text-xs font-bold text-[#222222]">
                      #{pass.publicId}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[#222222]">{pass.venueName}</h3>
                  <p className="text-xs text-zinc-600 mt-0.5">
                    {pass.venueLocality}, Vijayawada · {pass.guestCount} Guests
                  </p>
                  <p className="text-xs font-semibold text-[#FF6A00] mt-2">
                    {new Date(pass.startsAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                  <a
                    href={`https://wa.me/918885640260?text=${encodeURIComponent(
                      `Hi Happigo! Please resend my entry pass for Booking #${pass.publicId} at ${pass.venueName}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Get Pass on WhatsApp</span>
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: HAPPIGO OFFERS */}
      {activeTab === "offers" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-[#222222] mb-1">Happigo Offers &amp; Promo Codes</h2>
          <p className="text-xs text-zinc-500 mb-5">
            Copy any active Vijayawada celebration offer code and apply it when booking your slot.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {HAPPIGO_OFFERS.map((offer) => (
              <div
                key={offer.code}
                className="rounded-xl border border-zinc-200 p-4 flex flex-col justify-between hover:border-orange-300 transition"
              >
                <div>
                  <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#FF6A00]">
                    {offer.tag}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-[#222222]">{offer.title}</h3>
                  <p className="mt-1 text-xs text-zinc-500">{offer.desc}</p>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-lg bg-zinc-50 border border-dashed border-orange-300 px-3 py-2">
                  <span className="font-mono text-xs font-bold text-[#222222] tracking-wider">
                    {offer.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyCode(offer.code)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6A00] hover:underline cursor-pointer"
                  >
                    {copiedCode === offer.code ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: REWARDS */}
      {activeTab === "rewards" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-[#222222] mb-1">Your Happigo Rewards</h2>
          <p className="text-xs text-zinc-500 mb-5">
            Tap any reward card below to unlock your exclusive Vijayawada celebration perk.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {REWARD_CARDS.map((reward) => {
              const unlocked = Boolean(unlockedRewards[reward.id]);
              return (
                <div
                  key={reward.id}
                  className={`rounded-2xl border p-5 flex flex-col justify-between transition ${
                    unlocked
                      ? "border-orange-300 bg-orange-50/50"
                      : "border-zinc-200 bg-gradient-to-br from-[#FF6A00] to-[#EA580C] text-white"
                  }`}
                >
                  <div>
                    <Gift className={`h-7 w-7 ${unlocked ? "text-[#FF6A00]" : "text-white"}`} />
                    <h3 className={`mt-3 text-base font-bold ${unlocked ? "text-[#222222]" : "text-white"}`}>
                      {reward.title}
                    </h3>
                    <p className={`mt-1 text-xs ${unlocked ? "text-zinc-600" : "text-orange-100"}`}>
                      {reward.subtitle}
                    </p>
                  </div>

                  {unlocked ? (
                    <div className="mt-4 flex items-center justify-between rounded-lg bg-white border border-orange-200 px-3 py-2">
                      <span className="font-mono text-xs font-bold text-[#222222]">
                        {reward.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyCode(reward.code)}
                        className="text-xs font-bold text-[#FF6A00] hover:underline cursor-pointer"
                      >
                        {copiedCode === reward.code ? "Copied" : "Copy"}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => unlockReward(reward.id)}
                      className="mt-5 w-full rounded-lg bg-white py-2 text-xs font-bold text-[#FF6A00] hover:bg-orange-50 transition cursor-pointer"
                    >
                      Tap to Unlock Reward
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 7: HELP & SUPPORT */}
      {activeTab === "support" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-[#222222]">Raise a Support Request</h2>
            <p className="text-xs text-zinc-500 mt-0.5 mb-4">
              Need help with a booking, rescheduling, cake decor, or refund? Send us a message below.
            </p>
            <form onSubmit={handleSubmitTicket} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Help rescheduling my Benz Circle theatre slot"
                  className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Details</label>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={ticketBody}
                  onChange={(e) => setTicketBody(e.target.value)}
                  placeholder="Share your booking ID, preferred date/time, or question..."
                  className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-sm focus:border-[#FF6A00] focus:outline-none"
                />
              </div>
              {ticketMsg && (
                <p className="text-xs font-medium text-[#FF6A00]">{ticketMsg}</p>
              )}
              <button
                type="submit"
                disabled={ticketBusy}
                className="inline-flex items-center gap-2 rounded-lg bg-[#FF6A00] hover:bg-[#E65100] px-5 py-2.5 text-xs font-bold text-white transition cursor-pointer disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{ticketBusy ? "Submitting..." : "Submit Support Ticket"}</span>
              </button>
            </form>

            {tickets.length > 0 && (
              <div className="mt-6 pt-5 border-t border-zinc-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">
                  Your Previous Tickets
                </h3>
                <div className="space-y-2.5">
                  {tickets.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-xl bg-zinc-50 border border-zinc-200/70 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#222222]">{t.subject}</span>
                        <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#FF6A00]">
                          {t.status}
                        </span>
                      </div>
                      <p className="text-zinc-600 mt-1">{t.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
              <h3 className="text-base font-bold text-[#222222]">Instant WhatsApp Concierge</h3>
              <p className="text-xs text-zinc-500 mt-1">
                Fastest response for Vijayawada bookings, cake delivery, and last-minute slot availability.
              </p>
              <a
                href="https://wa.me/918885640260?text=Hi%20Happigo%20Support!%20I%20need%20help%20with%20my%20account."
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 py-2.5 text-xs font-bold text-white transition"
              >
                <Phone className="h-4 w-4" />
                <span>Chat on WhatsApp (+91 88856 40260)</span>
              </a>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs space-y-3 text-xs">
              <h3 className="text-sm font-bold text-[#222222]">Quick FAQs</h3>
              <div>
                <p className="font-semibold text-[#222222]">Can we bring outside cake &amp; food?</p>
                <p className="text-zinc-500 mt-0.5">Yes, birthday cakes &amp; snacks are allowed at almost all listed Vijayawada spaces.</p>
              </div>
              <div>
                <p className="font-semibold text-[#222222]">How does the 30% advance work?</p>
                <p className="text-zinc-500 mt-0.5">You pay 30% online to lock your slot immediately and settle the remaining 70% at the venue.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: ACCOUNTS & SETTINGS */}
      {activeTab === "settings" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs space-y-5">
          <h2 className="text-lg font-bold text-[#222222]">Accounts &amp; Preferences</h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                Preferred Vijayawada Hub
              </label>
              <select
                value={preferredHub}
                onChange={(e) => savePreferredHub(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3.5 py-2.5 text-sm text-[#222222] focus:border-[#FF6A00] focus:outline-none"
              >
                <option value="Benz Circle">Benz Circle (MG Road)</option>
                <option value="Moghalrajpuram">Moghalrajpuram</option>
                <option value="Labbipet">Labbipet Commercial</option>
                <option value="Governorpet">Governorpet</option>
                <option value="Auto Nagar">Auto Nagar</option>
                <option value="Kanuru">Kanuru</option>
                <option value="Krishnalanka">Krishnalanka</option>
              </select>
              {hubSaved && (
                <p className="text-xs text-emerald-700 font-medium mt-1">
                  Preferred hub saved!
                </p>
              )}
            </div>

            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 text-xs">
              <p className="font-bold text-[#222222]">Booking &amp; Pass Notifications</p>
              <p className="text-zinc-500 mt-1">
                Entry passes, OTP verification codes, and slot alerts are sent to{" "}
                <strong className="text-[#222222]">{profile.email}</strong>
                {profile.phone ? ` and WhatsApp ${profile.phone}` : ""}. Use &ldquo;Edit Profile&rdquo; above anytime to update your name or mobile number.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 9: HAPPIGO CARE */}
      {activeTab === "care" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-[#FF6A00]">
              <HeartHandshake className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#222222]">Happigo Care Promise</h2>
              <p className="text-xs text-zinc-500">
                100% verified celebration spaces &amp; zero-stress support across Vijayawada
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 text-xs">
            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4">
              <ShieldCheck className="h-5 w-5 text-[#FF6A00] mb-2" />
              <p className="font-bold text-[#222222]">100% Physically Audited</p>
              <p className="text-zinc-500 mt-1">
                Every theatre screen, Dolby Atmos sound system, and AC party hall is inspected before going live.
              </p>
            </div>
            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4">
              <Clock className="h-5 w-5 text-[#FF6A00] mb-2" />
              <p className="font-bold text-[#222222]">Guaranteed Slot Lock</p>
              <p className="text-zinc-500 mt-1">
                Zero double-bookings — once your 30% advance is confirmed, the space is reserved exclusively for you.
              </p>
            </div>
            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4">
              <Phone className="h-5 w-5 text-[#FF6A00] mb-2" />
              <p className="font-bold text-[#222222]">24x7 Vijayawada Desk</p>
              <p className="text-zinc-500 mt-1">
                Reach our local team anytime on WhatsApp (+91 88856 40260) or happigo.india@gmail.com.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
