export interface MockVenue {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  venueType: "PRIVATE_THEATRE" | "PARTY_HALL" | "CELEBRATION_SPACE" | "BIRTHDAY_VENUE";
  status: "APPROVED";
  isDemo: boolean;
  isFeatured: boolean;
  isVerified: boolean;
  locality: string;
  addressLine: string;
  pincode: string;
  latitude: number;
  longitude: number;
  minCapacity: number;
  maxCapacity: number;
  recommendedCapacity: number;
  startingPricePaise: number;
  avgRating: number;
  reviewCount: number;
  cancellationPolicy: string;
  houseRules: string;
  contactPhone: string;
  contactEmail: string;
  city: {
    id: string;
    slug: string;
    name: string;
    state: string;
  };
  media: {
    id: string;
    url: string;
    alt: string;
    isPrimary: boolean;
    sortOrder: number;
  }[];
  amenities: { id: string; name: string }[];
  spaces: {
    id: string;
    slug: string;
    name: string;
    description: string;
    capacity: number;
    recommendedCapacity: number;
    media: { url: string }[];
    packages: {
      id: string;
      name: string;
      description: string;
      pricePaise: number;
      durationMin: number;
      inclusions: { id: string; label: string }[];
    }[];
  }[];
  packages: {
    id: string;
    name: string;
    description: string;
    pricePaise: number;
    durationMin: number;
    inclusions: { id: string; label: string }[];
  }[];
  addons: {
    id: string;
    name: string;
    description: string;
    pricePaise: number;
  }[];
  reviews: {
    id: string;
    rating: number;
    body: string;
    customer: { name: string };
    createdAt: string;
  }[];
}

export const MOCK_VENUES: MockVenue[] = [
  {
    id: "v-glow-theatre",
    slug: "glow-private-theatre-benz-circle",
    name: "Glow Private Mini Theatre",
    tagline: "4K Laser Projection, Dolby Atmos 7.1 & Recliner Lounge",
    description:
      "Vijayawada's premier private theatre celebration hub at Benz Circle. Designed for birthdays, romantic anniversaries, surprise proposals, and OTT group watch parties. Features plush leather recliners, atmospheric LED backlighting, customizable digital birthday marquee, and top-tier sound acoustics.",
    venueType: "PRIVATE_THEATRE",
    status: "APPROVED",
    isDemo: true,
    isFeatured: true,
    isVerified: true,
    locality: "Benz Circle",
    addressLine: "Plot 42, 2nd Floor, Near Jyothi Mahal, Benz Circle, Vijayawada",
    pincode: "520010",
    latitude: 16.5033,
    longitude: 80.6462,
    minCapacity: 2,
    maxCapacity: 20,
    recommendedCapacity: 12,
    startingPricePaise: 349900,
    avgRating: 4.9,
    reviewCount: 142,
    cancellationPolicy: "Free cancellation up to 48 hours before slot time. 50% refund within 24-48 hours.",
    houseRules: "Outside snacks allowed with prior approval. No smoking or alcohol inside the theatre hall.",
    contactPhone: "+91 98480 12345",
    contactEmail: "glow.theatre@partyvenuevij.in",
    city: { id: "c-vja", slug: "vijayawada", name: "Vijayawada", state: "Andhra Pradesh" },
    media: [
      {
        id: "m-1",
        url: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1200&q=80",
        alt: "Glow Private Theatre main cinema screen and recliners",
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: "m-2",
        url: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
        alt: "Screening lounge atmosphere",
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    amenities: [
      { id: "a-1", name: "4K Laser Screen" },
      { id: "a-2", name: "Dolby Atmos 7.1" },
      { id: "a-3", name: "Recliner Seats" },
      { id: "a-4", name: "Cake Cutting Table" },
      { id: "a-5", name: "Air Conditioned" },
    ],
    spaces: [
      {
        id: "sp-1",
        slug: "theatre-one-vip",
        name: "Theatre One VIP",
        description: "12-seater luxury theater room with custom lighting presets and cake table.",
        capacity: 12,
        recommendedCapacity: 8,
        media: [{ url: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80" }],
        packages: [
          {
            id: "pkg-1",
            name: "Celebration Special (3 Hours)",
            description: "Full private hall access with birthday balloon styling and custom screen poster greeting.",
            pricePaise: 349900,
            durationMin: 180,
            inclusions: [
              { id: "i-1", label: "3 Hours Exclusive Screen Access" },
              { id: "i-2", label: "Custom Name on Digital Screen" },
              { id: "i-3", label: "Balloon Arch & Cake Table Decor" },
              { id: "i-4", label: "High-Speed OTT Netflix/Prime Streaming" },
            ],
          },
        ],
      },
      {
        id: "sp-2",
        slug: "theatre-two-grand",
        name: "Theatre Two Grand",
        description: "20-seater extended hall for larger friend groups and family celebrations.",
        capacity: 20,
        recommendedCapacity: 15,
        media: [{ url: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80" }],
        packages: [
          {
            id: "pkg-2",
            name: "Grand Group Package (3 Hours)",
            description: "Spacious seating with full Dolby acoustics and party lighting setup.",
            pricePaise: 449900,
            durationMin: 180,
            inclusions: [
              { id: "i-5", label: "3 Hours Full Hall Access" },
              { id: "i-6", label: "Party Lighting & Sound Setup" },
              { id: "i-7", label: "Cake Cutting Accessories Provided" },
            ],
          },
        ],
      },
    ],
    packages: [
      {
        id: "pkg-1",
        name: "Celebration Special (3 Hours)",
        description: "Full private hall access with birthday balloon styling and custom screen poster greeting.",
        pricePaise: 349900,
        durationMin: 180,
        inclusions: [
          { id: "i-1", label: "3 Hours Exclusive Screen Access" },
          { id: "i-2", label: "Custom Name on Digital Screen" },
          { id: "i-3", label: "Balloon Arch & Cake Table Decor" },
          { id: "i-4", label: "High-Speed OTT Streaming" },
        ],
      },
    ],
    addons: [
      { id: "ad-1", name: "Fog Entry Machine", description: "Dramatic smoke / fog effect during cake cutting", pricePaise: 69900 },
      { id: "ad-2", name: "Polaroid Photo Bundle (10 prints)", description: "Instant keepsake photos taken by host", pricePaise: 49900 },
      { id: "ad-3", name: "Snack & Popcorn Tub Combo", description: "Fresh butter popcorn & cool drinks for 10 guests", pricePaise: 89900 },
    ],
    reviews: [
      { id: "rev-1", rating: 5, body: "Celebrated my best friend's 25th birthday here. The screen quality and sound were phenomenal. Highly recommended in Vijayawada!", customer: { name: "Ananya Reddy" }, createdAt: "2026-09-28" },
      { id: "rev-2", rating: 5, body: "Super clean recliners and helpful staff. The customized video played right on cue when the cake arrived.", customer: { name: "Karthik Varma" }, createdAt: "2026-09-15" },
    ],
  },
  {
    id: "v-ribbon-loft",
    slug: "ribbon-loft-celebration-hall-governorpet",
    name: "Ribbon Loft Banquet & Party Hall",
    tagline: "Elegant Modern Hall for Birthdays, Engagements & Family Gatherings",
    description:
      "A spacious, centrally air-conditioned boutique party hall located in prime Governorpet. Perfect for gatherings of 25 to 80 guests. Comes with banquet seating, dedicated stage backdrop, professional audio mixer, and an expansive dining/buffet area.",
    venueType: "PARTY_HALL",
    status: "APPROVED",
    isDemo: true,
    isFeatured: true,
    isVerified: true,
    locality: "Governorpet",
    addressLine: "Opp. Subham Kalyana Mandapam, Governorpet, Vijayawada",
    pincode: "520002",
    latitude: 16.519,
    longitude: 80.63,
    minCapacity: 20,
    maxCapacity: 80,
    recommendedCapacity: 50,
    startingPricePaise: 799900,
    avgRating: 4.8,
    reviewCount: 96,
    cancellationPolicy: "Cancel up to 72 hours before slot for 90% refund.",
    houseRules: "Music must follow local decibel limits after 10 PM. Outside caterers welcomed.",
    contactPhone: "+91 99890 54321",
    contactEmail: "ribbonloft@partyvenuevij.in",
    city: { id: "c-vja", slug: "vijayawada", name: "Vijayawada", state: "Andhra Pradesh" },
    media: [
      {
        id: "m-3",
        url: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80",
        alt: "Ribbon Loft main banquet setup",
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    amenities: [
      { id: "a-6", name: "Central AC" },
      { id: "a-7", name: "Stage & Lighting" },
      { id: "a-8", name: "Buffet Dining Area" },
      { id: "a-9", name: "Valet Parking" },
      { id: "a-10", name: "Generator Backup" },
    ],
    spaces: [
      {
        id: "sp-3",
        slug: "main-hall",
        name: "Grand Ballroom",
        description: "Air-conditioned celebration floor with stage and banquet table seating.",
        capacity: 80,
        recommendedCapacity: 50,
        media: [{ url: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80" }],
        packages: [
          {
            id: "pkg-3",
            name: "Half-Day Grand Event (4 Hours)",
            description: "4 hours full hall booking with stage lighting, sound system, and buffet counters.",
            pricePaise: 799900,
            durationMin: 240,
            inclusions: [
              { id: "i-8", label: "4 Hours Venue Access" },
              { id: "i-9", label: "Microphones & Audio Console" },
              { id: "i-10", label: "Cleaning and Dining Setup Staff" },
            ],
          },
        ],
      },
    ],
    packages: [
      {
        id: "pkg-3",
        name: "Half-Day Grand Event (4 Hours)",
        description: "4 hours full hall booking with stage lighting, sound system, and buffet counters.",
        pricePaise: 799900,
        durationMin: 240,
        inclusions: [
          { id: "i-8", label: "4 Hours Venue Access" },
          { id: "i-9", label: "Microphones & Audio Console" },
          { id: "i-10", label: "Cleaning and Dining Setup Staff" },
        ],
      },
    ],
    addons: [
      { id: "ad-4", name: "Floral Stage Arch", description: "Fresh flower stage backdrop decoration", pricePaise: 249900 },
      { id: "ad-5", name: "Welcome Drink Counter", description: "Mocktail bar setup for all arriving guests", pricePaise: 189900 },
    ],
    reviews: [
      { id: "rev-3", rating: 5, body: "Hosted my daughter's first birthday here. Seamless experience, spacious and very clean.", customer: { name: "Suresh Babji" }, createdAt: "2026-09-20" },
    ],
  },
  {
    id: "v-starlit-theatre",
    slug: "starlit-mini-theatre-moghalrajpuram",
    name: "Starlit Mini Theatre & Lounge",
    tagline: "Starlit Fiber-Optic Ceiling & 150-inch UHD Screen",
    description:
      "A boutique, cozy private theatre in Moghalrajpuram with an enchanting starlit ceiling effect, RGB mood control, premium 150-inch projector screen, and PS5 gaming station. Perfect for memorable intimate birthday surprises and anniversary dates.",
    venueType: "PRIVATE_THEATRE",
    status: "APPROVED",
    isDemo: true,
    isFeatured: true,
    isVerified: true,
    locality: "Moghalrajpuram",
    addressLine: "Near Siddhartha Arts College Road, Moghalrajpuram, Vijayawada",
    pincode: "520010",
    latitude: 16.51,
    longitude: 80.655,
    minCapacity: 2,
    maxCapacity: 16,
    recommendedCapacity: 10,
    startingPricePaise: 299900,
    avgRating: 4.9,
    reviewCount: 168,
    cancellationPolicy: "Full refund 48 hours before booking.",
    houseRules: "Shoes to be removed at the reception lounge. Enjoy the plush carpeted floor.",
    contactPhone: "+91 97000 88990",
    contactEmail: "starlit@partyvenuevij.in",
    city: { id: "c-vja", slug: "vijayawada", name: "Vijayawada", state: "Andhra Pradesh" },
    media: [
      {
        id: "m-4",
        url: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1200&q=80",
        alt: "Starlit intimate lounge and starry lights",
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    amenities: [
      { id: "a-11", name: "Starry Ceiling" },
      { id: "a-12", name: "150\" 4K Screen" },
      { id: "a-13", name: "PS5 Console" },
      { id: "a-14", name: "Photo Booth Props" },
    ],
    spaces: [
      {
        id: "sp-4",
        slug: "star-room",
        name: "Star Room",
        description: "Intimate private theatre with star lights, bean bags, and recliners.",
        capacity: 16,
        recommendedCapacity: 10,
        media: [{ url: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=800&q=80" }],
        packages: [
          {
            id: "pkg-4",
            name: "Starlight Birthday Package (2.5 Hours)",
            description: "2.5 hours screening, custom music playlist, balloon decor, and celebration props.",
            pricePaise: 299900,
            durationMin: 150,
            inclusions: [
              { id: "i-11", label: "2.5 Hours Screen Access" },
              { id: "i-12", label: "Starlit Ceiling Lighting" },
              { id: "i-13", label: "Cake Table & Sparkler Entry" },
            ],
          },
        ],
      },
    ],
    packages: [
      {
        id: "pkg-4",
        name: "Starlight Birthday Package (2.5 Hours)",
        description: "2.5 hours screening, custom music playlist, balloon decor, and celebration props.",
        pricePaise: 299900,
        durationMin: 150,
        inclusions: [
          { id: "i-11", label: "2.5 Hours Screen Access" },
          { id: "i-12", label: "Starlit Ceiling Lighting" },
          { id: "i-13", label: "Cake Table & Sparkler Entry" },
        ],
      },
    ],
    addons: [
      { id: "ad-6", name: "PS5 Gaming Time (1 Hour)", description: "Play FIFA, Mortal Kombat, or racing games", pricePaise: 59900 },
      { id: "ad-7", name: "Flower Bouquet Surprise", description: "Handcrafted rose bouquet presented at check-in", pricePaise: 49900 },
    ],
    reviews: [
      { id: "rev-4", rating: 5, body: "The starry ceiling was unbelievable! My fiancé was stunned by the surprise anniversary setup.", customer: { name: "Pooja V." }, createdAt: "2026-09-24" },
    ],
  },
  {
    id: "v-lotus-studio",
    slug: "lotus-party-studio-labbipet",
    name: "Lotus Studio & Terrace Lounge",
    tagline: "Aesthetic Rooftop Deck & Creative Birthday Studio",
    description:
      "Located in trendy Labbipet, Lotus Studio offers an indoor neon photo-ready space combined with a cool rooftop open terrace overlooking the city. Highly popular for 18th/21st birthdays, bachelorette parties, and casual get-togethers.",
    venueType: "CELEBRATION_SPACE",
    status: "APPROVED",
    isDemo: true,
    isFeatured: true,
    isVerified: true,
    locality: "Labbipet",
    addressLine: "MG Road, Opposite Trendset Mall, Labbipet, Vijayawada",
    pincode: "520010",
    latitude: 16.5078,
    longitude: 80.641,
    minCapacity: 10,
    maxCapacity: 45,
    recommendedCapacity: 25,
    startingPricePaise: 549900,
    avgRating: 4.7,
    reviewCount: 78,
    cancellationPolicy: "Full refund 48 hours in advance.",
    houseRules: "No loud terrace music past 10:30 PM. Rooftop railing safety rules apply.",
    contactPhone: "+91 96521 44332",
    contactEmail: "lotus@partyvenuevij.in",
    city: { id: "c-vja", slug: "vijayawada", name: "Vijayawada", state: "Andhra Pradesh" },
    media: [
      {
        id: "m-5",
        url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
        alt: "Lotus Studio party lights and celebration setup",
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    amenities: [
      { id: "a-15", name: "Open-Air Terrace" },
      { id: "a-16", name: "Neon Backdrops" },
      { id: "a-17", name: "DJ Sound Box" },
      { id: "a-18", name: "Fairy Lights" },
    ],
    spaces: [
      {
        id: "sp-5",
        slug: "studio-and-terrace",
        name: "Studio & Rooftop Terrace",
        description: "Both indoor air-conditioned studio room and outdoor terrace deck.",
        capacity: 45,
        recommendedCapacity: 25,
        media: [{ url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80" }],
        packages: [
          {
            id: "pkg-5",
            name: "Sunset Celebration Package (3.5 Hours)",
            description: "Access to both studio and open terrace deck with mood lighting and Bluetooth party sound.",
            pricePaise: 549900,
            durationMin: 210,
            inclusions: [
              { id: "i-14", label: "Indoor AC Lounge + Open Terrace" },
              { id: "i-15", label: "Neon Birthday Signs Included" },
              { id: "i-16", label: "Party Speaker with Mic" },
            ],
          },
        ],
      },
    ],
    packages: [
      {
        id: "pkg-5",
        name: "Sunset Celebration Package (3.5 Hours)",
        description: "Access to both studio and open terrace deck with mood lighting and Bluetooth party sound.",
        pricePaise: 549900,
        durationMin: 210,
        inclusions: [
          { id: "i-14", label: "Indoor AC Lounge + Open Terrace" },
          { id: "i-15", label: "Neon Birthday Signs Included" },
          { id: "i-16", label: "Party Speaker with Mic" },
        ],
      },
    ],
    addons: [
      { id: "ad-8", name: "Live Mocktail Bartender", description: "Dedicated bartender serving fresh mocktails for 3 hours", pricePaise: 199900 },
      { id: "ad-9", name: "Barbeque Grill Setup", description: "Electric BBQ grill for snacks on the terrace", pricePaise: 99900 },
    ],
    reviews: [
      { id: "rev-5", rating: 5, body: "Best rooftop party spot in Vijayawada! The view near Trendset Mall at night is wonderful.", customer: { name: "Naveen Chowdary" }, createdAt: "2026-09-11" },
    ],
  },
  {
    id: "v-amber-room",
    slug: "amber-birthday-lounge-autonagar",
    name: "Amber Birthday & Kids Party Lounge",
    tagline: "Dedicated Theme Decor, Soft Play Zone & Family Dining",
    description:
      "A purpose-built celebration lounge in Auto Nagar specifically designed for kids' birthdays, family naming ceremonies, and baby showers. Equipped with soft foam play corners, candy floss station setup, and vibrant balloon themes.",
    venueType: "BIRTHDAY_VENUE",
    status: "APPROVED",
    isDemo: true,
    isFeatured: true,
    isVerified: true,
    locality: "Auto Nagar",
    addressLine: "100ft Road, Near IT Park Junction, Auto Nagar, Vijayawada",
    pincode: "520007",
    latitude: 16.49,
    longitude: 80.66,
    minCapacity: 15,
    maxCapacity: 40,
    recommendedCapacity: 25,
    startingPricePaise: 449900,
    avgRating: 4.8,
    reviewCount: 84,
    cancellationPolicy: "Cancel 48 hours before for full refund.",
    houseRules: "Kids must be supervised in the play area. Non-staining party poppers allowed.",
    contactPhone: "+91 94401 22334",
    contactEmail: "amber@partyvenuevij.in",
    city: { id: "c-vja", slug: "vijayawada", name: "Vijayawada", state: "Andhra Pradesh" },
    media: [
      {
        id: "m-6",
        url: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80",
        alt: "Amber kids party lounge colorful balloons and tables",
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    amenities: [
      { id: "a-19", name: "Soft Play Corner" },
      { id: "a-20", name: "Cartoon Themes" },
      { id: "a-21", name: "AC Party Hall" },
      { id: "a-22", name: "Car Parking" },
    ],
    spaces: [
      {
        id: "sp-6",
        slug: "amber-hall",
        name: "Celebration Arena",
        description: "Vibrant family party hall with dedicated photo backdrop and kid-friendly seating.",
        capacity: 40,
        recommendedCapacity: 25,
        media: [{ url: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=800&q=80" }],
        packages: [
          {
            id: "pkg-6",
            name: "Kids Theme Birthday Delight (3 Hours)",
            description: "3 hours hall access with balloon arch, cartoon cutouts, and cake cutting music.",
            pricePaise: 449900,
            durationMin: 180,
            inclusions: [
              { id: "i-17", label: "3 Hours Hall Access" },
              { id: "i-18", label: "Theme Balloon Decor (Choice of 5 colors)" },
              { id: "i-19", label: "Sound & Microphone System" },
            ],
          },
        ],
      },
    ],
    packages: [
      {
        id: "pkg-6",
        name: "Kids Theme Birthday Delight (3 Hours)",
        description: "3 hours hall access with balloon arch, cartoon cutouts, and cake cutting music.",
        pricePaise: 449900,
        durationMin: 180,
        inclusions: [
          { id: "i-17", label: "3 Hours Hall Access" },
          { id: "i-18", label: "Theme Balloon Decor" },
          { id: "i-19", label: "Sound & Microphone System" },
        ],
      },
    ],
    addons: [
      { id: "ad-10", name: "Cotton Candy / Popcorn Cart", description: "Unlimited cotton candy for 2 hours", pricePaise: 149900 },
      { id: "ad-11", name: "Magic Show & Balloon Twister (45 mins)", description: "Live kids entertainer", pricePaise: 299900 },
    ],
    reviews: [
      { id: "rev-6", rating: 5, body: "Held our son's 5th birthday here. The kids had a blast in the play area and the decor was gorgeous.", customer: { name: "Swapna Krishna" }, createdAt: "2026-09-08" },
    ],
  },
  {
    id: "v-cinemania-kanuru",
    slug: "cinemania-private-cinema-kanuru",
    name: "Cinemania Cinema Lounge",
    tagline: "4K Laser & Acoustic Recliners for Small Celebrations",
    description:
      "A high-tech private cinema space situated in Kanuru, near VR Siddhartha College. Features Dolby surround audio, intimate luxury couches, photo-shoot backdrops, and customized celebration video projections.",
    venueType: "PRIVATE_THEATRE",
    status: "APPROVED",
    isDemo: true,
    isFeatured: false,
    isVerified: true,
    locality: "Kanuru",
    addressLine: "Kanuru Main Road, Near VRSEC, Vijayawada",
    pincode: "520007",
    latitude: 16.4866,
    longitude: 80.6865,
    minCapacity: 2,
    maxCapacity: 15,
    recommendedCapacity: 10,
    startingPricePaise: 329900,
    avgRating: 4.8,
    reviewCount: 62,
    cancellationPolicy: "Cancel 48 hours before for 100% refund.",
    houseRules: "No outside food except birthday cake. No pets allowed.",
    contactPhone: "+91 98888 77766",
    contactEmail: "cinemania@partyvenuevij.in",
    city: { id: "c-vja", slug: "vijayawada", name: "Vijayawada", state: "Andhra Pradesh" },
    media: [
      {
        id: "m-7",
        url: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
        alt: "Cinemania luxury couches and theatre projection",
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    amenities: [
      { id: "a-23", name: "4K HDR Laser" },
      { id: "a-24", name: "Recliner Lounges" },
      { id: "a-25", name: "Birthday Decor" },
      { id: "a-26", name: "AC Lounge" },
    ],
    spaces: [
      {
        id: "sp-7",
        slug: "screen-one",
        name: "Cinema Hall Alpha",
        description: "15-guest private screening room with neon aesthetic.",
        capacity: 15,
        recommendedCapacity: 10,
        media: [{ url: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80" }],
        packages: [
          {
            id: "pkg-7",
            name: "Celebration Block (3 Hours)",
            description: "3 hours screening with cake table, neon signs, and photo setup.",
            pricePaise: 329900,
            durationMin: 180,
            inclusions: [
              { id: "i-20", label: "3 Hours Screen Booking" },
              { id: "i-21", label: "Birthday Greeting on Screen" },
              { id: "i-22", label: "Cake Table with Sparkler Lights" },
            ],
          },
        ],
      },
    ],
    packages: [
      {
        id: "pkg-7",
        name: "Celebration Block (3 Hours)",
        description: "3 hours screening with cake table, neon signs, and photo setup.",
        pricePaise: 329900,
        durationMin: 180,
        inclusions: [
          { id: "i-20", label: "3 Hours Screen Booking" },
          { id: "i-21", label: "Birthday Greeting on Screen" },
          { id: "i-22", label: "Cake Table with Sparkler Lights" },
        ],
      },
    ],
    addons: [
      { id: "ad-12", name: "Surprise Cake (1 Kg Chocolate Truffle)", description: "Freshly baked cake ready at the venue", pricePaise: 79900 },
    ],
    reviews: [
      { id: "rev-7", rating: 5, body: "Great sound and comfortable seats. Conveniently located near Kanuru.", customer: { name: "Harish S." }, createdAt: "2026-08-30" },
    ],
  },
];
