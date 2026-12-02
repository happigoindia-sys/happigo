export type PlacementKey = "HERO_BANNER" | "RECOMMENDED_BOOST" | "PREMIERE_SPOTLIGHT";
export type BillingModeKey = "FIXED_PREPAID" | "COMMISSION_BOOST";
export type DurationDays = 7 | 15 | 30;

export interface PlacementMeta {
  key: PlacementKey;
  title: string;
  subtitle: string;
  badge: string;
  maxSlots: number;
  pricesPaise: Record<DurationDays, number>;
  features: string[];
}

export const PROMOTION_PLACEMENTS: Record<PlacementKey, PlacementMeta> = {
  HERO_BANNER: {
    key: "HERO_BANNER",
    title: "Hero Banner Spotlight",
    subtitle: "Top full-width scrolling carousel seen by every visitor first",
    badge: "Highest Visibility",
    maxSlots: 5,
    pricesPaise: {
      7: 99900,   // ₹999
      15: 179900, // ₹1,799
      30: 299900, // ₹2,999
    },
    features: [
      "Full-width homepage top scrolling banner",
      "Auto-styled in Happigo cinema ticket layout",
      "Direct click-through to your venue booking page",
      "Live click & booking performance tracking",
    ],
  },
  RECOMMENDED_BOOST: {
    key: "RECOMMENDED_BOOST",
    title: "Recommended Top-Pin Boost",
    subtitle: "Pin your venue card to the front of Recommended Spaces",
    badge: "Best Value",
    maxSlots: 5,
    pricesPaise: {
      7: 49900,   // ₹499
      15: 89900,  // ₹899
      30: 149900, // ₹1,499
    },
    features: [
      "Priority placement in Recommended Spaces row",
      "Highlighted SPONSORED / FEATURED badge",
      "Boosted ranking in Vijayawada search results",
      "Ideal for steady daily bookings",
    ],
  },
  PREMIERE_SPOTLIGHT: {
    key: "PREMIERE_SPOTLIGHT",
    title: "Premiere Spaces Feature",
    subtitle: "Featured inside the dark Premiere Spaces showcase band",
    badge: "Premium Showcase",
    maxSlots: 5,
    pricesPaise: {
      7: 69900,   // ₹699
      15: 119900, // ₹1,199
      30: 199900, // ₹1,999
    },
    features: [
      "Dark high-contrast Premiere Spaces showcase",
      "PREMIERE orange badge on your venue poster",
      "Ideal for 4K theatres & new venue launches",
      "Admin verified & scheduled automatically",
    ],
  },
};

export const DURATION_OPTIONS: DurationDays[] = [7, 15, 30];

export const COMMISSION_BOOST_EXTRA_PCT = 5;

export const HAPPIGO_PROMO_UPI = {
  upiId: "happigo.ads@okaxis",
  phone: "+91 88856 40260",
  payeeName: "Happigo Technologies Pvt. Ltd.",
};

export const BANNER_PRESET_IMAGES = [
  { label: "4K Private Theatre", url: "/venues/theatre_benz_circle.jpg" },
  { label: "Sunset Rooftop Deck", url: "/venues/rooftop_sunset_party.jpg" },
  { label: "Luxury Banquet Hall", url: "/venues/emerald_banquet_hall.jpg" },
  { label: "Couple Anniversary Suite", url: "/venues/couple_anniversary_suite.jpg" },
  { label: "Birthday Party Lounge", url: "/venues/birthday_cake_celebration.jpg" },
  { label: "VIP Recliner Arena", url: "/venues/vip_recliner_lounge.jpg" },
];

export function calculatePromotionTerms(
  placement: PlacementKey,
  billingMode: BillingModeKey,
  durationDays: DurationDays
): { pricePaise: number; extraCommissionPct: number } {
  if (billingMode === "COMMISSION_BOOST") {
    return {
      pricePaise: 0,
      extraCommissionPct: COMMISSION_BOOST_EXTRA_PCT,
    };
  }
  const meta = PROMOTION_PLACEMENTS[placement];
  return {
    pricePaise: meta.pricesPaise[durationDays],
    extraCommissionPct: 0,
  };
}
