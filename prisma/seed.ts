import { VenueType, type PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { slugify } from "@/lib/utils";

const photos = [
  "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=80",
];

async function hours(db: PrismaClient, spaceId: string) {
  await db.operatingHours.createMany({
    data: Array.from({ length: 7 }).map((_, weekday) => ({
      spaceId,
      weekday,
      openMinute: 10 * 60,
      closeMinute: 22 * 60,
      isClosed: false,
    })),
  });
}

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@demo.partyvenue.in";
  const ownerEmail = process.env.OWNER_EMAIL ?? "owner@demo.partyvenue.in";
  const staffEmail = process.env.STAFF_EMAIL ?? "staff@demo.partyvenue.in";
  const customerEmail = process.env.CUSTOMER_EMAIL ?? "customer@demo.partyvenue.in";

  const [admin, owner, staffUser, customer] = await Promise.all([
    prisma.user.upsert({
      where: { email: adminEmail },
      update: {},
      create: {
        email: adminEmail,
        name: "Demo Admin",
        role: "PLATFORM_ADMIN",
        passwordHash: await hashPassword(process.env.ADMIN_PASSWORD ?? "DemoAdmin!234"),
        emailVerified: new Date(),
      },
    }),
    prisma.user.upsert({
      where: { email: ownerEmail },
      update: {},
      create: {
        email: ownerEmail,
        name: "Demo Owner",
        role: "VENUE_OWNER",
        phone: "9876543210",
        passwordHash: await hashPassword(process.env.OWNER_PASSWORD ?? "DemoOwner!234"),
        emailVerified: new Date(),
      },
    }),
    prisma.user.upsert({
      where: { email: staffEmail },
      update: {},
      create: {
        email: staffEmail,
        name: "Demo Staff",
        role: "VENUE_STAFF",
        passwordHash: await hashPassword(process.env.STAFF_PASSWORD ?? "DemoStaff!234"),
        emailVerified: new Date(),
      },
    }),
    prisma.user.upsert({
      where: { email: customerEmail },
      update: {},
      create: {
        email: customerEmail,
        name: "Demo Customer",
        role: "CUSTOMER",
        phone: "9123456780",
        passwordHash: await hashPassword(process.env.CUSTOMER_PASSWORD ?? "DemoCustomer!234"),
        emailVerified: new Date(),
      },
    }),
  ]);

  const city = await prisma.city.upsert({
    where: { slug: "vijayawada" },
    update: {},
    create: {
      slug: "vijayawada",
      name: "Vijayawada",
      state: "Andhra Pradesh",
      country: "IN",
      latitude: 16.5062,
      longitude: 80.648,
    },
  });

  const occasions = await Promise.all(
    [
      ["birthday", "Birthday"],
      ["private-theatre", "Private theatre"],
      ["anniversary", "Anniversary"],
      ["proposal", "Proposal"],
      ["celebration", "Celebration"],
    ].map(([slug, name]) =>
      prisma.occasion.upsert({ where: { slug }, update: {}, create: { slug, name } }),
    ),
  );

  await prisma.commissionConfig.upsert({
    where: { venueId: undefined as unknown as string },
    update: {},
    create: { bps: 1000, model: "BOOKING_COMMISSION", isActive: true },
  }).catch(async () => {
    const existing = await prisma.commissionConfig.findFirst({ where: { venueId: null } });
    if (!existing) {
      await prisma.commissionConfig.create({ data: { bps: 1000, isActive: true } });
    }
  });

  await prisma.platformSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      json: { city: "vijayawada", holdMinutes: 10, advanceBps: 5000 },
    },
  });

  const venuesSpec = [
    {
      name: "Glow Demo Private Theatre",
      locality: "Benz Circle",
      type: VenueType.PRIVATE_THEATRE,
      lat: 16.5033,
      lng: 80.6462,
      cap: [2, 20, 12],
      price: 399900,
      featured: true,
      spaces: [
        { name: "Theatre One", cap: 12, rec: 8 },
        { name: "Theatre Two", cap: 20, rec: 15 },
      ],
    },
    {
      name: "Ribbon Loft Demo Hall",
      locality: "Governorpet",
      type: VenueType.PARTY_HALL,
      lat: 16.519,
      lng: 80.63,
      cap: [10, 80, 40],
      price: 899900,
      featured: true,
      spaces: [{ name: "Celebration Hall", cap: 80, rec: 50 }],
    },
    {
      name: "Starlit Mini Theatre Demo",
      locality: "Moghalrajpuram",
      type: VenueType.PRIVATE_THEATRE,
      lat: 16.51,
      lng: 80.655,
      cap: [2, 16, 10],
      price: 349900,
      featured: false,
      spaces: [{ name: "Star Room", cap: 16, rec: 10 }],
    },
    {
      name: "Lotus Party Studio Demo",
      locality: "Labbipet",
      type: VenueType.CELEBRATION_SPACE,
      lat: 16.5078,
      lng: 80.641,
      cap: [8, 40, 25],
      price: 649900,
      featured: false,
      spaces: [
        { name: "Studio Floor", cap: 40, rec: 25 },
        { name: "Rooftop Deck", cap: 20, rec: 12 },
      ],
    },
    {
      name: "Amber Room Demo",
      locality: "Auto Nagar",
      type: VenueType.BIRTHDAY_VENUE,
      lat: 16.49,
      lng: 80.66,
      cap: [6, 30, 18],
      price: 499900,
      featured: true,
      spaces: [{ name: "Amber Hall", cap: 30, rec: 18 }],
    },
  ];

  for (const [i, spec] of venuesSpec.entries()) {
    const slug = slugify(spec.name);
    const venue = await prisma.venue.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        ownerId: owner.id,
        cityId: city.id,
        name: spec.name,
        tagline: "DEMO venue — not a real business",
        description:
          "This is a clearly marked DEMO listing for Party Venue development in Vijayawada. It showcases packages, add-ons, and availability without representing a real venue brand.",
        venueType: spec.type,
        status: "APPROVED",
        isDemo: true,
        isFeatured: spec.featured,
        isVerified: true,
        locality: spec.locality,
        addressLine: `${120 + i}, Demo Street, ${spec.locality}, Vijayawada`,
        pincode: "520010",
        latitude: spec.lat,
        longitude: spec.lng,
        minCapacity: spec.cap[0],
        maxCapacity: spec.cap[1],
        recommendedCapacity: spec.cap[2],
        startingPricePaise: spec.price,
        avgRating: 4.6,
        reviewCount: 1,
        cancellationPolicy:
          "Cancel 48 hours before start for a full advance refund. Later cancellations are reviewed case by case.",
        houseRules: "No outside DJ without approval. Decorations must be removed after the slot, including buffer time.",
        contactPhone: "9876500000",
        contactEmail: ownerEmail,
        approvedAt: new Date(),
        submittedAt: new Date(),
      },
    });

    await prisma.venueMedia.deleteMany({ where: { venueId: venue.id } });
    await prisma.venueMedia.create({
      data: {
        venueId: venue.id,
        ownerType: "VENUE",
        url: photos[i % photos.length],
        alt: `${venue.name} cover`,
        isPrimary: true,
        sortOrder: 0,
      },
    });
    for (const occ of occasions) {
      await prisma.venueOccasion.upsert({
        where: { venueId_occasionId: { venueId: venue.id, occasionId: occ.id } },
        update: {},
        create: { venueId: venue.id, occasionId: occ.id },
      });
    }
    for (const name of ["Parking", "AC", "Decor support", "Cake table", "Music system"]) {
      await prisma.venueAmenity.upsert({
        where: { venueId_name: { venueId: venue.id, name } },
        update: {},
        create: { venueId: venue.id, name },
      });
    }

    for (const [si, spaceSpec] of spec.spaces.entries()) {
      const space = await prisma.space.upsert({
        where: { venueId_slug: { venueId: venue.id, slug: slugify(spaceSpec.name) } },
        update: {},
        create: {
          venueId: venue.id,
          name: spaceSpec.name,
          slug: slugify(spaceSpec.name),
          description: `DEMO space ${spaceSpec.name} with seating for ${spaceSpec.cap} guests.`,
          capacity: spaceSpec.cap,
          recommendedCapacity: spaceSpec.rec,
          minDurationMin: 60,
          slotIntervalMin: 30,
          bufferMin: 15,
          displayOrder: si,
        },
      });
      await prisma.operatingHours.deleteMany({ where: { spaceId: space.id } });
      await hours(prisma, space.id);

      const pkg = await prisma.package.create({
        data: {
          venueId: venue.id,
          spaceId: space.id,
          name: si === 0 ? "Birthday Basic (DEMO)" : "Celebration Premium (DEMO)",
          description: "Includes room, basic lighting, and a cake table. DEMO package.",
          pricePaise: spec.price + si * 50000,
          durationMin: 120,
          inclusions: {
            create: [
              { label: "Dedicated space" },
              { label: "Basic lighting" },
              { label: "Cake table" },
              { label: "Staff support" },
            ],
          },
        },
      });
      void pkg;
    }

    await prisma.addon.createMany({
      data: [
        { venueId: venue.id, name: "Cake (DEMO)", description: "1kg demo cake add-on", pricePaise: 80000 },
        { venueId: venue.id, name: "Fog (DEMO)", description: "Entry fog effect", pricePaise: 120000 },
        { venueId: venue.id, name: "Photography (DEMO)", description: "1-hour coverage", pricePaise: 250000 },
      ],
    });
  }

  const membership = await prisma.venueStaff.upsert({
    where: {
      venueId_userId: {
        venueId: (await prisma.venue.findFirstOrThrow({ where: { ownerId: owner.id } })).id,
        userId: staffUser.id,
      },
    },
    update: { isActive: true },
    create: {
      venueId: (await prisma.venue.findFirstOrThrow({ where: { ownerId: owner.id } })).id,
      userId: staffUser.id,
    },
  });
  await prisma.staffPermissionGrant.deleteMany({ where: { venueStaffId: membership.id } });
  await prisma.staffPermissionGrant.createMany({
    data: ["CALENDAR", "BOOKINGS", "OFFLINE_BOOKING", "CUSTOMERS"].map((permission) => ({
      venueStaffId: membership.id,
      permission: permission as never,
    })),
  });

  const venue = await prisma.venue.findFirstOrThrow({ where: { ownerId: owner.id } });
  const space = await prisma.space.findFirstOrThrow({ where: { venueId: venue.id } });
  const pkg = await prisma.package.findFirstOrThrow({ where: { spaceId: space.id } });

  const start = new Date();
  start.setDate(start.getDate() - 3);
  start.setHours(16, 0, 0, 0);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);

  const existingDemoBooking = await prisma.booking.findFirst({
    where: { publicId: "PV-DEMO0001" },
  });
  if (!existingDemoBooking) {
    const booking = await prisma.booking.create({
      data: {
        publicId: "PV-DEMO0001",
        customerId: customer.id,
        venueId: venue.id,
        spaceId: space.id,
        packageId: pkg.id,
        status: "COMPLETED",
        source: "ONLINE",
        guestCount: 8,
        occasion: "birthday",
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: "9123456780",
        startsAt: start,
        endsAt: end,
        bufferEndsAt: new Date(end.getTime() + 15 * 60 * 1000),
        packageSnapshot: { name: pkg.name, pricePaise: pkg.pricePaise, durationMin: pkg.durationMin },
        addonsSnapshot: [],
        pricingSnapshot: {},
        packageAmountPaise: pkg.pricePaise,
        addonsAmountPaise: 0,
        totalAmountPaise: pkg.pricePaise,
        advanceAmountPaise: Math.round(pkg.pricePaise / 2),
        paidAmountPaise: Math.round(pkg.pricePaise / 2),
        remainingAmountPaise: Math.round(pkg.pricePaise / 2),
        paymentStatus: "CAPTURED",
        commissionBps: 1000,
        commissionAmountPaise: Math.round(pkg.pricePaise * 0.1),
        completedAt: end,
      },
    });
    await prisma.review.create({
      data: {
        bookingId: booking.id,
        venueId: venue.id,
        customerId: customer.id,
        rating: 5,
        body: "DEMO review from a completed booking. The space was easy to book and the slot stayed blocked on the calendar.",
        status: "PUBLISHED",
      },
    });
  }

  console.log("Seed complete. Demo logins:");
  console.log(`  Admin    ${admin.email}`);
  console.log(`  Owner    ${owner.email}`);
  console.log(`  Staff    ${staffUser.email}`);
  console.log(`  Customer ${customer.email}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
