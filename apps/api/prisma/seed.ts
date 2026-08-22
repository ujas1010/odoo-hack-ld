import { PrismaClient, Visibility, ExpenseCategory } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding with rich realistic dataset...");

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

  // 2. Hash default password for real bcrypt logins
  const defaultPasswordHash = await bcrypt.hash("Password123!", 10);

  // 3. Create Users
  const adminUser = await prisma.user.create({
    data: {
      id: "usr_admin_001",
      email: "admin@globetrotter.com",
      name: "Eleanor Vance",
      password: defaultPasswordHash,
      role: "admin",
      language: "en",
      photoUrl:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    },
  });

  const demoUser = await prisma.user.create({
    data: {
      id: "usr_demo_001",
      email: "demo@globetrotter.com",
      name: "Alex Rover",
      password: defaultPasswordHash,
      role: "member",
      language: "en",
      photoUrl:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
    },
  });

  const sarahUser = await prisma.user.create({
    data: {
      id: "usr_sarah_002",
      email: "sarah@globetrotter.com",
      name: "Sarah Jenkins",
      password: defaultPasswordHash,
      role: "member",
      language: "fr",
      photoUrl:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
    },
  });

  const marcusUser = await prisma.user.create({
    data: {
      id: "usr_marcus_003",
      email: "marcus@globetrotter.com",
      name: "Marcus Chen",
      password: defaultPasswordHash,
      role: "member",
      language: "en",
      photoUrl:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    },
  });

  console.log(
    `👤 Created 4 users with credentials (Password: Password123!): ${adminUser.email}, ${demoUser.email}, ${sarahUser.email}, ${marcusUser.email}`,
  );

  // 4. Seed 16 Global Cities
  const citiesData = [
    {
      id: "city_paris",
      name: "Paris",
      country: "France",
      region: "Europe",
      costIndex: 4,
      popularity: 98,
      description:
        "The City of Light, world capital of art, fashion, gastronomy, and iconic culture.",
      imageUrl:
        "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_tokyo",
      name: "Tokyo",
      country: "Japan",
      region: "Asia",
      costIndex: 4,
      popularity: 97,
      description:
        "A dazzling metropolis where neon skyscrapers blend seamlessly with tranquil historic shrines.",
      imageUrl:
        "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_rome",
      name: "Rome",
      country: "Italy",
      region: "Europe",
      costIndex: 3,
      popularity: 95,
      description:
        "The Eternal City, steeped in 2,500 years of history, art, Roman architecture, and culinary mastery.",
      imageUrl:
        "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_newyork",
      name: "New York",
      country: "United States",
      region: "North America",
      costIndex: 5,
      popularity: 96,
      description:
        "The premier global hub of theater, towering skyscrapers, Central Park, and diverse neighborhoods.",
      imageUrl:
        "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_barcelona",
      name: "Barcelona",
      country: "Spain",
      region: "Europe",
      costIndex: 3,
      popularity: 93,
      description:
        "Catalan coastal capital famed for Antoni Gaudí architecture, Mediterranean beaches, and lively tapas bars.",
      imageUrl:
        "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_kyoto",
      name: "Kyoto",
      country: "Japan",
      region: "Asia",
      costIndex: 3,
      popularity: 90,
      description:
        "The imperial cultural heart of Japan with over 1,000 Buddhist temples, zen gardens, and geisha districts.",
      imageUrl:
        "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_bali",
      name: "Bali",
      country: "Indonesia",
      region: "Asia",
      costIndex: 2,
      popularity: 94,
      description:
        "Tropical island paradise celebrated for lush terraced rice paddies, surfing, coral reefs, and spiritual temples.",
      imageUrl:
        "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_london",
      name: "London",
      country: "United Kingdom",
      region: "Europe",
      costIndex: 4,
      popularity: 95,
      description:
        "Historic metropolis boasting Royal Palaces, West End theaters, world-class free museums, and vibrant pubs.",
      imageUrl:
        "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_amsterdam",
      name: "Amsterdam",
      country: "Netherlands",
      region: "Europe",
      costIndex: 4,
      popularity: 89,
      description:
        "Picturesque canal city recognized for cycling culture, historic gabled houses, and the Rijksmuseum.",
      imageUrl:
        "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_sydney",
      name: "Sydney",
      country: "Australia",
      region: "Oceania",
      costIndex: 4,
      popularity: 88,
      description:
        "Stunning harbor metropolis home to Bondi Beach, Sydney Opera House, and coastal walking trails.",
      imageUrl:
        "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_santorini",
      name: "Santorini",
      country: "Greece",
      region: "Europe",
      costIndex: 4,
      popularity: 91,
      description:
        "Cycladic jewel of whitewashed cliffside villages, blue-domed churches, and volcanic sunset panoramas.",
      imageUrl:
        "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_bangkok",
      name: "Bangkok",
      country: "Thailand",
      region: "Asia",
      costIndex: 2,
      popularity: 91,
      description:
        "High-energy Southeast Asian gateway packed with gilded temples, floating markets, and legendary street food.",
      imageUrl:
        "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_dubai",
      name: "Dubai",
      country: "United Arab Emirates",
      region: "Middle East",
      costIndex: 5,
      popularity: 92,
      description:
        "Futuristic luxury destination famed for the Burj Khalifa, desert dune bashing, and massive shopping emporiums.",
      imageUrl:
        "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_cairo",
      name: "Cairo",
      country: "Egypt",
      region: "Africa",
      costIndex: 2,
      popularity: 85,
      description:
        "Vibrant capital on the Nile River, doorstep to the Great Pyramids of Giza and Sphinx.",
      imageUrl:
        "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_capetown",
      name: "Cape Town",
      country: "South Africa",
      region: "Africa",
      costIndex: 3,
      popularity: 87,
      description:
        "Coastal paradise nestled beneath Table Mountain with penguin colonies, vineyards, and dramatic ocean drives.",
      imageUrl:
        "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "city_riodejaneiro",
      name: "Rio de Janeiro",
      country: "Brazil",
      region: "South America",
      costIndex: 3,
      popularity: 89,
      description:
        "Iconic South American hub famous for Christ the Redeemer, Copacabana beach, and lush rainforest peaks.",
      imageUrl:
        "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=800&q=80",
    },
  ];

  for (const city of citiesData) {
    await prisma.city.create({ data: city });
  }
  console.log(`🏙️ Seeded ${citiesData.length} global cities.`);

  // 5. Seed Catalog Activities across multiple cities and categories
  const activitiesData = [
    // Paris
    {
      id: "act_louvre",
      cityId: "city_paris",
      name: "Louvre Museum Masterpieces Tour",
      category: "culture",
      estimatedCost: 25.0,
      durationMinutes: 180,
      description:
        "Explore the world's largest art museum and see the Mona Lisa, Venus de Milo, and French Crown Jewels.",
      imageUrl:
        "https://images.unsplash.com/photo-1565099824688-e93eb20fe622?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_eiffel",
      cityId: "city_paris",
      name: "Eiffel Tower Summit Sunset Access",
      category: "sightseeing",
      estimatedCost: 35.0,
      durationMinutes: 120,
      description:
        "Ascend to the top deck of the Eiffel Tower for sweeping 360-degree twilight views over Paris.",
      imageUrl:
        "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_seine_cruise",
      cityId: "city_paris",
      name: "Seine River Gourmet Dinner Cruise",
      category: "food & drink",
      estimatedCost: 85.0,
      durationMinutes: 150,
      description:
        "Savor a 4-course French meal with fine wine as illuminated monuments glide gently by.",
      imageUrl:
        "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_montmartre_walk",
      cityId: "city_paris",
      name: "Montmartre & Sacré-Cœur Walking Tour",
      category: "culture",
      estimatedCost: 15.0,
      durationMinutes: 120,
      description:
        "Wander bohemian cobblestone alleys, artists' squares, and the hilltop Sacré-Cœur Basilica.",
      imageUrl:
        "https://images.unsplash.com/photo-1509299349698-dd22323b5963?auto=format&fit=crop&w=600&q=80",
    },

    // Tokyo
    {
      id: "act_shibuya_sky",
      cityId: "city_tokyo",
      name: "Shibuya Sky Rooftop Observatory",
      category: "sightseeing",
      estimatedCost: 20.0,
      durationMinutes: 90,
      description:
        "360-degree open-air glass deck 230 meters above the world-famous Shibuya Scramble Crossing.",
      imageUrl:
        "https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_teamlab_planets",
      cityId: "city_tokyo",
      name: "teamLab Planets Immersive Digital Art",
      category: "entertainment",
      estimatedCost: 32.0,
      durationMinutes: 120,
      description:
        "Walk through water and body-immersive digital floral installations in Tokyo's Toyosu district.",
      imageUrl:
        "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_tsukiji_food",
      cityId: "city_tokyo",
      name: "Tsukiji Outer Market Tasting Tour",
      category: "food & drink",
      estimatedCost: 55.0,
      durationMinutes: 150,
      description:
        "Taste fresh otoro sashimi, tamagoyaki, wagyu skewers, and ceremonial grade matcha with a local chef.",
      imageUrl:
        "https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_sensoji",
      cityId: "city_tokyo",
      name: "Sensō-ji Temple & Asakusa Rickshaw Tour",
      category: "culture",
      estimatedCost: 28.0,
      durationMinutes: 90,
      description:
        "Discover Tokyo's oldest temple and explore traditional Nakamise shopping street in a wooden rickshaw.",
      imageUrl:
        "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80",
    },

    // Kyoto
    {
      id: "act_fushimi_inari",
      cityId: "city_kyoto",
      name: "Fushimi Inari Torii Gates Sunrise Hike",
      category: "nature",
      estimatedCost: 0.0,
      durationMinutes: 150,
      description:
        "Hike through 10,000 vibrant vermilion Torii gates snaking up the sacred Mount Inari.",
      imageUrl:
        "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_arashiyama_bamboo",
      cityId: "city_kyoto",
      name: "Arashiyama Bamboo Grove & Monkey Park",
      category: "nature",
      estimatedCost: 10.0,
      durationMinutes: 120,
      description:
        "Stroll through towering emerald bamboo groves and feed wild macaques overlooking the Kyoto basin.",
      imageUrl:
        "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80",
    },

    // Rome
    {
      id: "act_colosseum",
      cityId: "city_rome",
      name: "Colosseum Arena Floor & Roman Forum VIP",
      category: "culture",
      estimatedCost: 40.0,
      durationMinutes: 180,
      description:
        "Walk onto the gladiator arena floor and wander the ruins of the Roman Empire and Palatine Hill.",
      imageUrl:
        "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_vatican",
      cityId: "city_rome",
      name: "Vatican Museums & Sistine Chapel",
      category: "culture",
      estimatedCost: 35.0,
      durationMinutes: 210,
      description:
        "Marvel at Michelangelo's Renaissance frescoes in the Sistine Chapel and Saint Peter's Basilica.",
      imageUrl:
        "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_pasta_class",
      cityId: "city_rome",
      name: "Handmade Pasta & Tiramisu Cooking Masterclass",
      category: "food & drink",
      estimatedCost: 65.0,
      durationMinutes: 180,
      description:
        "Make fresh fettuccine, filled ravioli, and traditional coffee tiramisu accompanied by Italian wines.",
      imageUrl:
        "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80",
    },

    // Barcelona
    {
      id: "act_sagrada_familia",
      cityId: "city_barcelona",
      name: "Sagrada Família Fast-Track & Towers",
      category: "culture",
      estimatedCost: 36.0,
      durationMinutes: 120,
      description:
        "Witness the stained-glass forest and towering spires of Gaudí's world-famous basilica.",
      imageUrl:
        "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_park_guell",
      cityId: "city_barcelona",
      name: "Park Güell Mosaic Terraces Tour",
      category: "sightseeing",
      estimatedCost: 14.0,
      durationMinutes: 90,
      description:
        "Explore the colorful mosaic dragon stairway and serpentine stone colonnades overlooking the city.",
      imageUrl:
        "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_tapas_crawl",
      cityId: "city_barcelona",
      name: "El Born & Gothic Quarter Tapas Crawl",
      category: "food & drink",
      estimatedCost: 50.0,
      durationMinutes: 150,
      description:
        "Taste Iberian ham, patatas bravas, Catalan cheeses, and local vermouth at four historic bodegas.",
      imageUrl:
        "https://images.unsplash.com/photo-1515443961218-a51367888e4b?auto=format&fit=crop&w=600&q=80",
    },

    // Bali
    {
      id: "act_ubud_swing",
      cityId: "city_bali",
      name: "Ubud Rice Terrace Jungle Swing & Waterfall",
      category: "adventure",
      estimatedCost: 30.0,
      durationMinutes: 240,
      description:
        "Soar over Tegallalang terraced paddies on a jungle swing and swim in Tegenungan Waterfall.",
      imageUrl:
        "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_uluwatu_sunset",
      cityId: "city_bali",
      name: "Uluwatu Cliff Temple & Kecak Fire Dance",
      category: "culture",
      estimatedCost: 20.0,
      durationMinutes: 150,
      description:
        "Watch the sun sink into the Indian Ocean while chanting dancers perform the ancient Kecak drama.",
      imageUrl:
        "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=600&q=80",
    },

    // New York
    {
      id: "act_broadway",
      cityId: "city_newyork",
      name: "Broadway Evening Musical Experience",
      category: "entertainment",
      estimatedCost: 120.0,
      durationMinutes: 150,
      description:
        "Attend an award-winning live theatrical performance in the heart of Manhattan's theater district.",
      imageUrl:
        "https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_central_park_bike",
      cityId: "city_newyork",
      name: "Central Park Guided Bike & Highlights Tour",
      category: "adventure",
      estimatedCost: 30.0,
      durationMinutes: 120,
      description:
        "Cycle through scenic meadows, Bethesda Fountain, Strawberry Fields, and the reservoir.",
      imageUrl:
        "https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "act_summit_one",
      cityId: "city_newyork",
      name: "SUMMIT One Vanderbilt Mirror Observatory",
      category: "sightseeing",
      estimatedCost: 45.0,
      durationMinutes: 90,
      description:
        "Experience multi-sensory mirrored art rooms and sky-high glass ledges overlooking the Empire State.",
      imageUrl:
        "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=600&q=80",
    },

    // Santorini
    {
      id: "act_santorini_catamaran",
      cityId: "city_santorini",
      name: "Caldera Sunset Catamaran Sailing Cruise",
      category: "adventure",
      estimatedCost: 110.0,
      durationMinutes: 300,
      description:
        "Sail past the Red Beach and volcanic hot springs with an open bar and Mediterranean BBQ dinner.",
      imageUrl:
        "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=600&q=80",
    },
  ];

  for (const activity of activitiesData) {
    await prisma.activity.create({ data: activity });
  }
  console.log(`🎯 Seeded ${activitiesData.length} catalog activities.`);

  // 6. Seed Saved Destinations for Users
  await prisma.savedDestination.createMany({
    data: [
      { userId: demoUser.id, cityId: "city_tokyo" },
      { userId: demoUser.id, cityId: "city_barcelona" },
      { userId: demoUser.id, cityId: "city_santorini" },
      { userId: sarahUser.id, cityId: "city_paris" },
      { userId: sarahUser.id, cityId: "city_bali" },
      { userId: marcusUser.id, cityId: "city_newyork" },
      { userId: marcusUser.id, cityId: "city_tokyo" },
    ],
  });

  // 7. Seed Trip 1: "European Grand Tour 2026" (Alex Rover - Public Trip)
  const euroTrip = await prisma.trip.create({
    data: {
      id: "trip_euro_2026",
      ownerId: demoUser.id,
      name: "European Grand Tour 2026",
      description:
        "An unforgettable summer getaway across the historic sights of Paris and Rome.",
      startDate: new Date("2026-06-10T00:00:00.000Z"),
      endDate: new Date("2026-06-20T00:00:00.000Z"),
      coverImageUrl:
        "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
      visibility: Visibility.public,
      shareSlug: "euro-tour-2026",
    },
  });

  const stopParis = await prisma.stop.create({
    data: {
      id: "stop_paris_001",
      tripId: euroTrip.id,
      cityId: "city_paris",
      arrivalDate: new Date("2026-06-10T00:00:00.000Z"),
      departureDate: new Date("2026-06-15T00:00:00.000Z"),
      order: 1,
    },
  });

  const stopRome = await prisma.stop.create({
    data: {
      id: "stop_rome_001",
      tripId: euroTrip.id,
      cityId: "city_rome",
      arrivalDate: new Date("2026-06-15T00:00:00.000Z"),
      departureDate: new Date("2026-06-20T00:00:00.000Z"),
      order: 2,
    },
  });

  await prisma.plannedActivity.createMany({
    data: [
      {
        id: "plan_euro_01",
        tripId: euroTrip.id,
        stopId: stopParis.id,
        activityId: "act_louvre",
        date: new Date("2026-06-11T00:00:00.000Z"),
        startTime: "10:00",
        order: 1,
        cost: 25.0,
        notes: "Timed entry slot reserved at the Pyramid entrance.",
      },
      {
        id: "plan_euro_02",
        tripId: euroTrip.id,
        stopId: stopParis.id,
        activityId: "act_eiffel",
        date: new Date("2026-06-12T00:00:00.000Z"),
        startTime: "18:00",
        order: 1,
        cost: 35.0,
        notes: "Summit elevator access at golden hour.",
      },
      {
        id: "plan_euro_03",
        tripId: euroTrip.id,
        stopId: stopParis.id,
        activityId: "act_seine_cruise",
        date: new Date("2026-06-13T00:00:00.000Z"),
        startTime: "20:00",
        order: 1,
        cost: 85.0,
        notes: "Gourmet dinner cruise embarking near Pont de l'Alma.",
      },
      {
        id: "plan_euro_04",
        tripId: euroTrip.id,
        stopId: stopRome.id,
        activityId: "act_colosseum",
        date: new Date("2026-06-16T00:00:00.000Z"),
        startTime: "09:30",
        order: 1,
        cost: 40.0,
        notes: "Meeting guide at Arch of Constantine.",
      },
      {
        id: "plan_euro_05",
        tripId: euroTrip.id,
        stopId: stopRome.id,
        activityId: "act_vatican",
        date: new Date("2026-06-17T00:00:00.000Z"),
        startTime: "13:30",
        order: 1,
        cost: 35.0,
        notes: "Sistine Chapel & St. Peter's Basilica fast-track.",
      },
      {
        id: "plan_euro_06",
        tripId: euroTrip.id,
        stopId: stopRome.id,
        activityId: "act_pasta_class",
        date: new Date("2026-06-18T00:00:00.000Z"),
        startTime: "17:00",
        order: 1,
        cost: 65.0,
        notes: "Cooking workshop in Trastevere with chef Marco.",
      },
    ],
  });

  await prisma.expense.createMany({
    data: [
      {
        id: "exp_euro_01",
        tripId: euroTrip.id,
        category: ExpenseCategory.transport,
        amount: 580.0,
        date: new Date("2026-06-10T00:00:00.000Z"),
        note: "Round-trip international flights JFK to CDG / FCO",
      },
      {
        id: "exp_euro_02",
        tripId: euroTrip.id,
        category: ExpenseCategory.accommodation,
        amount: 620.0,
        date: new Date("2026-06-10T00:00:00.000Z"),
        note: "Hotel Le Marais (Paris, 5 nights)",
      },
      {
        id: "exp_euro_03",
        tripId: euroTrip.id,
        category: ExpenseCategory.transport,
        amount: 110.0,
        date: new Date("2026-06-15T00:00:00.000Z"),
        note: "Air France flight transfer Paris to Rome",
      },
      {
        id: "exp_euro_04",
        tripId: euroTrip.id,
        category: ExpenseCategory.accommodation,
        amount: 540.0,
        date: new Date("2026-06-15T00:00:00.000Z"),
        note: "Boutique Hotel Navona (Rome, 5 nights)",
      },
      {
        id: "exp_euro_05",
        tripId: euroTrip.id,
        category: ExpenseCategory.meals,
        amount: 320.0,
        date: new Date("2026-06-14T00:00:00.000Z"),
        note: "Bistros, bakeries & gelato budget",
      },
    ],
  });

  // 8. Seed Trip 2: "Japan Cultural Expedition" (Alex Rover)
  const japanTrip = await prisma.trip.create({
    data: {
      id: "trip_japan_2026",
      ownerId: demoUser.id,
      name: "Japan Cultural Expedition",
      description:
        "Immersing in neon Tokyo tech culture followed by ancient Kyoto shrines and tea gardens.",
      startDate: new Date("2026-10-05T00:00:00.000Z"),
      endDate: new Date("2026-10-18T00:00:00.000Z"),
      coverImageUrl:
        "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
      visibility: Visibility.private,
      shareSlug: null,
    },
  });

  const stopTokyo = await prisma.stop.create({
    data: {
      id: "stop_tokyo_001",
      tripId: japanTrip.id,
      cityId: "city_tokyo",
      arrivalDate: new Date("2026-10-05T00:00:00.000Z"),
      departureDate: new Date("2026-10-12T00:00:00.000Z"),
      order: 1,
    },
  });

  const stopKyoto = await prisma.stop.create({
    data: {
      id: "stop_kyoto_001",
      tripId: japanTrip.id,
      cityId: "city_kyoto",
      arrivalDate: new Date("2026-10-12T00:00:00.000Z"),
      departureDate: new Date("2026-10-18T00:00:00.000Z"),
      order: 2,
    },
  });

  await prisma.plannedActivity.createMany({
    data: [
      {
        id: "plan_jp_01",
        tripId: japanTrip.id,
        stopId: stopTokyo.id,
        activityId: "act_shibuya_sky",
        date: new Date("2026-10-06T00:00:00.000Z"),
        startTime: "16:30",
        order: 1,
        cost: 20.0,
        notes: "Catching sunset over Shibuya Crossing.",
      },
      {
        id: "plan_jp_02",
        tripId: japanTrip.id,
        stopId: stopTokyo.id,
        activityId: "act_teamlab_planets",
        date: new Date("2026-10-07T00:00:00.000Z"),
        startTime: "11:00",
        order: 1,
        cost: 32.0,
        notes: "Remember shorts for water immersion exhibits.",
      },
      {
        id: "plan_jp_03",
        tripId: japanTrip.id,
        stopId: stopTokyo.id,
        activityId: "act_tsukiji_food",
        date: new Date("2026-10-08T00:00:00.000Z"),
        startTime: "09:00",
        order: 1,
        cost: 55.0,
        notes: "Morning seafood breakfast tour.",
      },
      {
        id: "plan_jp_04",
        tripId: japanTrip.id,
        stopId: stopKyoto.id,
        activityId: "act_fushimi_inari",
        date: new Date("2026-10-13T00:00:00.000Z"),
        startTime: "06:30",
        order: 1,
        cost: 0.0,
        notes: "Early sunrise hike before crowds arrive.",
      },
      {
        id: "plan_jp_05",
        tripId: japanTrip.id,
        stopId: stopKyoto.id,
        activityId: "act_arashiyama_bamboo",
        date: new Date("2026-10-14T00:00:00.000Z"),
        startTime: "10:00",
        order: 1,
        cost: 10.0,
        notes: "Bamboo grove and monkey sanctuary summit.",
      },
    ],
  });

  await prisma.expense.createMany({
    data: [
      {
        id: "exp_jp_01",
        tripId: japanTrip.id,
        category: ExpenseCategory.transport,
        amount: 890.0,
        date: new Date("2026-10-05T00:00:00.000Z"),
        note: "Direct flights to Tokyo Haneda (HND)",
      },
      {
        id: "exp_jp_02",
        tripId: japanTrip.id,
        category: ExpenseCategory.accommodation,
        amount: 980.0,
        date: new Date("2026-10-05T00:00:00.000Z"),
        note: "Shinjuku Granbell Hotel & Kyoto Machiya Ryokan",
      },
      {
        id: "exp_jp_03",
        tripId: japanTrip.id,
        category: ExpenseCategory.transport,
        amount: 140.0,
        date: new Date("2026-10-12T00:00:00.000Z"),
        note: "Shinkansen bullet train Tokyo to Kyoto (Nozomi Green car)",
      },
    ],
  });

  // 9. Seed Trip 3: "Tropical Bali Escape" (Sarah Jenkins)
  const baliTrip = await prisma.trip.create({
    data: {
      id: "trip_bali_2026",
      ownerId: sarahUser.id,
      name: "Tropical Bali Island Retreat",
      description: "Jungle villas in Ubud and sunset surf sessions in Uluwatu.",
      startDate: new Date("2026-08-01T00:00:00.000Z"),
      endDate: new Date("2026-08-10T00:00:00.000Z"),
      coverImageUrl:
        "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      visibility: Visibility.public,
      shareSlug: "bali-escape-2026",
    },
  });

  const stopBali = await prisma.stop.create({
    data: {
      id: "stop_bali_001",
      tripId: baliTrip.id,
      cityId: "city_bali",
      arrivalDate: new Date("2026-08-01T00:00:00.000Z"),
      departureDate: new Date("2026-08-10T00:00:00.000Z"),
      order: 1,
    },
  });

  await prisma.plannedActivity.createMany({
    data: [
      {
        id: "plan_bali_01",
        tripId: baliTrip.id,
        stopId: stopBali.id,
        activityId: "act_ubud_swing",
        date: new Date("2026-08-03T00:00:00.000Z"),
        startTime: "09:00",
        order: 1,
        cost: 30.0,
        notes: "Ubud terraced swing photoshoot.",
      },
      {
        id: "plan_bali_02",
        tripId: baliTrip.id,
        stopId: stopBali.id,
        activityId: "act_uluwatu_sunset",
        date: new Date("2026-08-05T00:00:00.000Z"),
        startTime: "17:30",
        order: 1,
        cost: 20.0,
        notes: "Cliffside temple sunset & Kecak dance.",
      },
    ],
  });

  await prisma.expense.createMany({
    data: [
      {
        id: "exp_bali_01",
        tripId: baliTrip.id,
        category: ExpenseCategory.transport,
        amount: 720.0,
        date: new Date("2026-08-01T00:00:00.000Z"),
        note: "Flight to Denpasar (DPS)",
      },
      {
        id: "exp_bali_02",
        tripId: baliTrip.id,
        category: ExpenseCategory.accommodation,
        amount: 450.0,
        date: new Date("2026-08-01T00:00:00.000Z"),
        note: "Private pool villa in Ubud (9 nights)",
      },
    ],
  });

  // 10. Seed Trip 4: "New York Art & Skyline" (Marcus Chen)
  const nyTrip = await prisma.trip.create({
    data: {
      id: "trip_ny_2026",
      ownerId: marcusUser.id,
      name: "New York Art & Skyline",
      description:
        "Broadway shows, Central Park cycling, and top culinary spots.",
      startDate: new Date("2026-09-15T00:00:00.000Z"),
      endDate: new Date("2026-09-22T00:00:00.000Z"),
      coverImageUrl:
        "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80",
      visibility: Visibility.private,
      shareSlug: null,
    },
  });

  const stopNY = await prisma.stop.create({
    data: {
      id: "stop_ny_001",
      tripId: nyTrip.id,
      cityId: "city_newyork",
      arrivalDate: new Date("2026-09-15T00:00:00.000Z"),
      departureDate: new Date("2026-09-22T00:00:00.000Z"),
      order: 1,
    },
  });

  await prisma.plannedActivity.createMany({
    data: [
      {
        id: "plan_ny_01",
        tripId: nyTrip.id,
        stopId: stopNY.id,
        activityId: "act_broadway",
        date: new Date("2026-09-17T00:00:00.000Z"),
        startTime: "19:00",
        order: 1,
        cost: 120.0,
        notes: "Orchestra row seats.",
      },
      {
        id: "plan_ny_02",
        tripId: nyTrip.id,
        stopId: stopNY.id,
        activityId: "act_central_park_bike",
        date: new Date("2026-09-18T00:00:00.000Z"),
        startTime: "10:30",
        order: 1,
        cost: 30.0,
        notes: "2-hour park highlights bike tour.",
      },
    ],
  });

  console.log(
    "✈️ Seeded 4 diverse trips with stops, planned activities, and categorized expenses.",
  );

  // ─── Localize all monetary values to Indian Rupees (₹) ─────────────────────
  // Catalog values above are authored at USD scale for readability; convert
  // every stored amount to realistic INR in a single atomic pass. Idempotent
  // because seeding wipes and recreates these rows on every run.
  const USD_TO_INR = 83;
  await prisma.activity.updateMany({
    data: { estimatedCost: { multiply: USD_TO_INR } },
  });
  await prisma.plannedActivity.updateMany({
    data: { cost: { multiply: USD_TO_INR } },
  });
  await prisma.expense.updateMany({
    data: { amount: { multiply: USD_TO_INR } },
  });
  console.log(
    `💰 Converted all catalog & trip prices to INR (×${USD_TO_INR}).`,
  );

  console.log("✅ Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
