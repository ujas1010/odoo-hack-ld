import { PrismaClient, Visibility, ExpenseCategory } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // 1. Clean existing records in reverse dependency order
  await prisma.savedDestination.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.plannedActivity.deleteMany();
  await prisma.stop.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.city.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.user.deleteMany();

  console.log("🧹 Cleared existing database tables.");

  // 2. Create Demo Users
  // Note: Storing plain/demonstration password hash format for seed
  const adminUser = await prisma.user.create({
    data: {
      id: "usr_admin_001",
      email: "admin@globetrotter.com",
      name: "Admin Traveler",
      password: "Password123!",
      role: "admin",
      language: "en",
      photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    },
  });

  const demoUser = await prisma.user.create({
    data: {
      id: "usr_demo_001",
      email: "demo@globetrotter.com",
      name: "Alex Rover",
      password: "Password123!",
      role: "member",
      language: "en",
      photoUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
    },
  });

  console.log(`👤 Created 2 users: ${adminUser.email}, ${demoUser.email}`);

  // 3. Seed Global Cities
  const citiesData = [
    {
      id: "city_paris",
      name: "Paris",
      country: "France",
      region: "Europe",
      costIndex: 4,
      popularity: 98,
      description: "The City of Light, famous for its art, gastronomy, and iconic architecture.",
      imageUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_tokyo",
      name: "Tokyo",
      country: "Japan",
      region: "Asia",
      costIndex: 4,
      popularity: 97,
      description: "A bustling metropolis blending ultra-modern neon skyscrapers with historic temples.",
      imageUrl: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_rome",
      name: "Rome",
      country: "Italy",
      region: "Europe",
      costIndex: 3,
      popularity: 95,
      description: "The Eternal City, overflowing with ancient ruins, world-class cuisine, and vibrant piazzas.",
      imageUrl: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_newyork",
      name: "New York",
      country: "United States",
      region: "North America",
      costIndex: 5,
      popularity: 96,
      description: "The city that never sleeps, home to Broadway, Central Park, and world-renowned skyline.",
      imageUrl: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_barcelona",
      name: "Barcelona",
      country: "Spain",
      region: "Europe",
      costIndex: 3,
      popularity: 93,
      description: "Catalan capital famed for Gaudí architecture, Mediterranean beaches, and tapas culture.",
      imageUrl: "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_london",
      name: "London",
      country: "United Kingdom",
      region: "Europe",
      costIndex: 4,
      popularity: 95,
      description: "Historic global capital filled with royal palaces, premier museums, and vibrant theater.",
      imageUrl: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_bangkok",
      name: "Bangkok",
      country: "Thailand",
      region: "Asia",
      costIndex: 2,
      popularity: 91,
      description: "Vibrant city famous for ornate shrines, lively street life, and exquisite cuisine.",
      imageUrl: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_kyoto",
      name: "Kyoto",
      country: "Japan",
      region: "Asia",
      costIndex: 3,
      popularity: 90,
      description: "Cultural heart of Japan with thousands of classical Buddhist temples, gardens, and imperial palaces.",
      imageUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_amsterdam",
      name: "Amsterdam",
      country: "Netherlands",
      region: "Europe",
      costIndex: 4,
      popularity: 89,
      description: "Charming canal city known for its artistic heritage, cycling culture, and narrow houses.",
      imageUrl: "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_sydney",
      name: "Sydney",
      country: "Australia",
      region: "Oceania",
      costIndex: 4,
      popularity: 88,
      description: "Coastal metropolis celebrated for its Sydney Opera House, Harbour Bridge, and surf beaches.",
      imageUrl: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_dubai",
      name: "Dubai",
      country: "United Arab Emirates",
      region: "Middle East",
      costIndex: 5,
      popularity: 92,
      description: "Futuristic luxury destination known for Burj Khalifa, desert safaris, and high-end shopping.",
      imageUrl: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_cairo",
      name: "Cairo",
      country: "Egypt",
      region: "Africa",
      costIndex: 2,
      popularity: 85,
      description: "Sprawling capital along the Nile, gateway to the Great Pyramids of Giza and ancient treasures.",
      imageUrl: "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=800&q=80",
    },
  ];

  for (const city of citiesData) {
    await prisma.city.create({ data: city });
  }

  console.log(`🏙️ Seeded ${citiesData.length} global cities.`);

  // 4. Seed Activities Catalog
  const activitiesData = [
    // Paris Activities
    {
      id: "act_louvre",
      cityId: "city_paris",
      name: "Louvre Museum Guided Tour",
      category: "culture",
      estimatedCost: 25.0,
      durationMinutes: 180,
      description: "Explore the world's largest art museum and view the Mona Lisa, Venus de Milo, and Winged Victory.",
      imageUrl: "https://images.unsplash.com/photo-1565099824688-e93eb20fe622?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_eiffel",
      cityId: "city_paris",
      name: "Eiffel Tower Summit Access",
      category: "sightseeing",
      estimatedCost: 35.0,
      durationMinutes: 120,
      description: "Ascend to the summit of the iconic Eiffel Tower for panoramic 360-degree views of Paris.",
      imageUrl: "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_seine_cruise",
      cityId: "city_paris",
      name: "Seine River Dinner Cruise",
      category: "food & drink",
      estimatedCost: 85.0,
      durationMinutes: 150,
      description: "Savor a gourmet multi-course French meal while gliding past illuminated monuments along the Seine.",
      imageUrl: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_montmartre_walk",
      cityId: "city_paris",
      name: "Montmartre & Sacré-Cœur Walking Tour",
      category: "culture",
      estimatedCost: 15.0,
      durationMinutes: 120,
      description: "Wander cobblestone alleys, artists' squares, and the magnificent Sacré-Cœur Basilica.",
      imageUrl: "https://images.unsplash.com/photo-1509299349698-dd22323b5963?auto=format&fit=crop&w=600&q=80",
    },

    // Tokyo Activities
    {
      id: "act_shibuya_sky",
      cityId: "city_tokyo",
      name: "Shibuya Sky Observatory",
      category: "sightseeing",
      estimatedCost: 20.0,
      durationMinutes: 90,
      description: "Stand atop Shibuya Scramble Square with open-air 360 views over the Tokyo skyline and Mt. Fuji.",
      imageUrl: "https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_teamlab_planets",
      cityId: "city_tokyo",
      name: "teamLab Planets Digital Art Museum",
      category: "entertainment",
      estimatedCost: 32.0,
      durationMinutes: 120,
      description: "Immerse yourself in mind-bending digital art installations and water-based sensory exhibitions.",
      imageUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_tsukiji_food",
      cityId: "city_tokyo",
      name: "Tsukiji Outer Market Food Tour",
      category: "food & drink",
      estimatedCost: 55.0,
      durationMinutes: 150,
      description: "Taste fresh sashimi, tamagoyaki, wagyu skewers, and matcha sweets with a local culinary guide.",
      imageUrl: "https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=600&q=80",
    },

    // Rome Activities
    {
      id: "act_colosseum",
      cityId: "city_rome",
      name: "Colosseum & Roman Forum VIP Tour",
      category: "culture",
      estimatedCost: 40.0,
      durationMinutes: 180,
      description: "Skip the line and explore the arena floor of the Colosseum followed by the Roman Forum and Palatine Hill.",
      imageUrl: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_vatican",
      cityId: "city_rome",
      name: "Vatican Museums & Sistine Chapel",
      category: "culture",
      estimatedCost: 35.0,
      durationMinutes: 210,
      description: "Marvel at Michelangelo’s ceiling frescoes in the Sistine Chapel and Saint Peter's Basilica.",
      imageUrl: "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_pasta_class",
      cityId: "city_rome",
      name: "Handmade Pasta & Tiramisu Masterclass",
      category: "food & drink",
      estimatedCost: 65.0,
      durationMinutes: 180,
      description: "Learn to make fresh fettuccine, ravioli, and traditional tiramisu with local Roman chefs.",
      imageUrl: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80",
    },

    // New York Activities
    {
      id: "act_broadway",
      cityId: "city_newyork",
      name: "Broadway Musical Evening",
      category: "entertainment",
      estimatedCost: 120.0,
      durationMinutes: 150,
      description: "Experience world-class live theater in the heart of Manhattan's theater district.",
      imageUrl: "https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_central_park_bike",
      cityId: "city_newyork",
      name: "Central Park Guided Bike Tour",
      category: "adventure",
      estimatedCost: 30.0,
      durationMinutes: 120,
      description: "Pedal past Bethesda Terrace, Strawberry Fields, and the reservoir on an invigorating guided tour.",
      imageUrl: "https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=600&q=80",
    },

    // Barcelona Activities
    {
      id: "act_sagrada_familia",
      cityId: "city_barcelona",
      name: "Sagrada Família Fast-Track & Towers",
      category: "culture",
      estimatedCost: 36.0,
      durationMinutes: 120,
      description: "Discover Antoni Gaudí’s unfinished masterpiece with audio guide and tower access.",
      imageUrl: "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_park_guell",
      cityId: "city_barcelona",
      name: "Park Güell Monumental Zone",
      category: "sightseeing",
      estimatedCost: 14.0,
      durationMinutes: 90,
      description: "Stroll through colorful mosaic serpentine benches and fairytale pavilions overlooking Barcelona.",
      imageUrl: "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=600&q=80",
    },
  ];

  for (const activity of activitiesData) {
    await prisma.activity.create({ data: activity });
  }

  console.log(`🎯 Seeded ${activitiesData.length} catalog activities.`);

  // 5. Seed Demo User Saved Destinations
  await prisma.savedDestination.createMany({
    data: [
      { userId: demoUser.id, cityId: "city_tokyo" },
      { userId: demoUser.id, cityId: "city_barcelona" },
    ],
  });

  // 6. Seed a Demo Trip for Alex Rover
  const demoTrip = await prisma.trip.create({
    data: {
      id: "trip_demo_euro_2026",
      ownerId: demoUser.id,
      name: "European Grand Tour 2026",
      description: "An unforgettable summer getaway across the historic sights of Paris and Rome.",
      startDate: new Date("2026-06-10T00:00:00.000Z"),
      endDate: new Date("2026-06-20T00:00:00.000Z"),
      coverImageUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
      visibility: Visibility.public,
      shareSlug: "euro-tour-2026",
    },
  });

  // 7. Seed Stops for Demo Trip
  const stopParis = await prisma.stop.create({
    data: {
      id: "stop_paris_001",
      tripId: demoTrip.id,
      cityId: "city_paris",
      arrivalDate: new Date("2026-06-10T00:00:00.000Z"),
      departureDate: new Date("2026-06-15T00:00:00.000Z"),
      order: 1,
    },
  });

  const stopRome = await prisma.stop.create({
    data: {
      id: "stop_rome_001",
      tripId: demoTrip.id,
      cityId: "city_rome",
      arrivalDate: new Date("2026-06-15T00:00:00.000Z"),
      departureDate: new Date("2026-06-20T00:00:00.000Z"),
      order: 2,
    },
  });

  // 8. Seed Planned Activities for Demo Trip
  await prisma.plannedActivity.createMany({
    data: [
      {
        id: "plan_act_001",
        tripId: demoTrip.id,
        stopId: stopParis.id,
        activityId: "act_louvre",
        date: new Date("2026-06-11T00:00:00.000Z"),
        startTime: "10:00",
        order: 1,
        cost: 25.0,
        notes: "Pre-purchased timed entry ticket.",
      },
      {
        id: "plan_act_002",
        tripId: demoTrip.id,
        stopId: stopParis.id,
        activityId: "act_eiffel",
        date: new Date("2026-06-12T00:00:00.000Z"),
        startTime: "18:00",
        order: 1,
        cost: 35.0,
        notes: "Sunset viewing from the summit.",
      },
      {
        id: "plan_act_003",
        tripId: demoTrip.id,
        stopId: stopRome.id,
        activityId: "act_colosseum",
        date: new Date("2026-06-16T00:00:00.000Z"),
        startTime: "09:30",
        order: 1,
        cost: 40.0,
        notes: "Meeting tour guide at Arch of Constantine.",
      },
      {
        id: "plan_act_004",
        tripId: demoTrip.id,
        stopId: stopRome.id,
        activityId: "act_pasta_class",
        date: new Date("2026-06-17T00:00:00.000Z"),
        startTime: "17:00",
        order: 1,
        cost: 65.0,
        notes: "Cooking class with wine pairing in Trastevere.",
      },
    ],
  });

  // 9. Seed Expenses for Demo Trip
  await prisma.expense.createMany({
    data: [
      {
        id: "exp_001",
        tripId: demoTrip.id,
        category: ExpenseCategory.transport,
        amount: 450.0,
        date: new Date("2026-06-10T00:00:00.000Z"),
        note: "Round-trip international flight tickets",
      },
      {
        id: "exp_002",
        tripId: demoTrip.id,
        category: ExpenseCategory.accommodation,
        amount: 520.0,
        date: new Date("2026-06-10T00:00:00.000Z"),
        note: "Hotel Le Marais (Paris, 5 nights)",
      },
      {
        id: "exp_003",
        tripId: demoTrip.id,
        category: ExpenseCategory.transport,
        amount: 85.0,
        date: new Date("2026-06-15T00:00:00.000Z"),
        note: "High-speed train / flight transfer to Rome",
      },
      {
        id: "exp_004",
        tripId: demoTrip.id,
        category: ExpenseCategory.accommodation,
        amount: 480.0,
        date: new Date("2026-06-15T00:00:00.000Z"),
        note: "Boutique Hotel Navona (Rome, 5 nights)",
      },
    ],
  });

  console.log(`✈️ Created demo trip "${demoTrip.name}" with stops, planned activities, and expenses.`);
  console.log("✅ Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
