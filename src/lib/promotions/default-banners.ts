export interface BannerSlide {
  id: string;
  brandTag: string;
  headline: string;
  offerLine: string;
  ctaText: string;
  ctaHref: string;
  footnote: string;
  rightTitle: string;
  rightSubtitle: string;
  image: string;
  leftBg: string;
  isPromoted?: boolean;
}

export const DEFAULT_HERO_SLIDES: BannerSlide[] = [
  {
    id: "default-private-theatres",
    brandTag: "PRIVATE 4K THEATRES",
    headline: "GET UP TO ₹500* OFF",
    offerLine: "ON YOUR FIRST 4K DOLBY ATMOS SLOT",
    ctaText: "Book Slot Now",
    ctaHref: "/venues/vijayawada/private-theatres",
    footnote: "*Instant 15-min lock · 30% UPI Advance",
    rightTitle: "4K LASER CINEMA",
    rightSubtitle: "BENZ CIRCLE · MOGHALRAJPURAM · LABBIPET",
    image: "/venues/theatre_benz_circle.jpg",
    leftBg: "from-[#1A1A1F] via-[#261A12] to-[#111114]",
  },
  {
    id: "default-rooftops",
    brandTag: "ROOFTOP & BIRTHDAY LOUNGES",
    headline: "CAKE & NEON DECOR",
    offerLine: "OPEN-SKY ROOFTOPS & PRIVATE PARTY SUITES",
    ctaText: "Explore Rooftops",
    ctaHref: "/venues/vijayawada",
    footnote: "*Custom balloon & fog entry available",
    rightTitle: "STARLIT DECKS",
    rightSubtitle: "CELEBRATE UNDER THE VIJAYAWADA SKY",
    image: "/venues/rooftop_sunset_party.jpg",
    leftBg: "from-[#121826] via-[#271710] to-[#0F1118]",
  },
  {
    id: "default-banquets",
    brandTag: "GRAND BANQUET & PARTY HALLS",
    headline: "HOST 50 TO 300 GUESTS",
    offerLine: "CENTRAL AC HALLS WITH STAGE & DINING",
    ctaText: "View Party Halls",
    ctaHref: "/venues/vijayawada/party-halls",
    footnote: "*100% Verified spaces · Zero brokerage",
    rightTitle: "EMERALD HALLS",
    rightSubtitle: "GOVERNORPET · AUTO NAGAR · BENZ CIRCLE",
    image: "/venues/emerald_banquet_hall.jpg",
    leftBg: "from-[#1C1714] via-[#2D1A0E] to-[#121212]",
  },
];
