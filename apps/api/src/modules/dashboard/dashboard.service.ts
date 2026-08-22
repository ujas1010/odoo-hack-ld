import { db } from "../../lib/db.js";

export async function getDashboardSummaryService(
  userId: string,
  userName?: string,
) {
  const now = new Date();

  // 1. User trip statistics
  const totalTrips = await db.trip.count({
    where: { ownerId: userId },
  });

  const upcomingTrips = await db.trip.count({
    where: {
      ownerId: userId,
      endDate: { gte: now },
    },
  });

  const savedDestinationsCount = await db.savedDestination.count({
    where: { userId },
  });

  // 2. Budget calculation across user trips
  const userTrips = await db.trip.findMany({
    where: { ownerId: userId },
    select: {
      id: true,
      expenses: { select: { amount: true } },
      plannedItems: { select: { cost: true } },
    },
  });

  let totalBudget = 0;
  for (const trip of userTrips) {
    for (const exp of trip.expenses) {
      totalBudget += Number(exp.amount);
    }
    for (const act of trip.plannedItems) {
      totalBudget += Number(act.cost);
    }
  }

  // 3. Recent Trips
  const recentTripsRaw = await db.trip.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: {
      _count: {
        select: {
          stops: true,
          plannedItems: true,
        },
      },
    },
  });

  const recentTrips = recentTripsRaw.map((t) => ({
    id: t.id,
    name: t.name,
    startDate: t.startDate.toISOString(),
    endDate: t.endDate.toISOString(),
    coverImageUrl: t.coverImageUrl,
    visibility: t.visibility as "private" | "public",
    stopsCount: t._count.stops,
    activitiesCount: t._count.plannedItems,
  }));

  // 4. Popular Cities
  const popularCities = await db.city.findMany({
    orderBy: { popularity: "desc" },
    take: 4,
    select: {
      id: true,
      name: true,
      country: true,
      popularity: true,
      imageUrl: true,
    },
  });

  const firstName = userName?.split(" ")[0] ?? "Traveler";

  return {
    title: `${firstName}'s Travel Dashboard`,
    updatedAt: new Date().toISOString(),
    stats: {
      totalTrips,
      upcomingTrips,
      savedDestinationsCount,
      totalBudget: Math.round(totalBudget * 100) / 100,
    },
    metrics: [
      {
        id: "trips",
        label: "Total Trips",
        value: totalTrips.toString().padStart(2, "0"),
        trend:
          upcomingTrips > 0
            ? `${upcomingTrips} upcoming adventure${upcomingTrips > 1 ? "s" : ""}`
            : "Plan your next getaway",
        tone: "primary" as const,
      },
      {
        id: "destinations",
        label: "Saved Destinations",
        value: savedDestinationsCount.toString().padStart(2, "0"),
        trend: "Bookmarked cities ready to explore",
        tone: "secondary" as const,
      },
      {
        id: "budget",
        label: "Estimated Budget",
        value: totalBudget.toLocaleString("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        }),
        trend: "Calculated across activities & expenses",
        tone: "success" as const,
      },
      {
        id: "explorer",
        label: "Explorer Status",
        value:
          totalTrips >= 5
            ? "Globetrotter"
            : totalTrips >= 2
              ? "Voyager"
              : "Nomad",
        trend: "Keep planning to unlock achievements",
        tone: "warning" as const,
      },
    ],
    recentTrips,
    popularDestinations: popularCities,
  };
}
