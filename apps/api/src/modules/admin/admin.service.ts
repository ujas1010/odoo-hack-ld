import { db } from "../../lib/db.js";
import type { AdminUsersQuery } from "@template/shared";

export async function getAdminStatsService() {
  const [
    totalUsers,
    totalTrips,
    totalStops,
    totalActivities,
    totalExpenses,
    expenseAgg,
    popularCitiesRaw,
    recentTripsRaw,
  ] = await Promise.all([
    db.user.count(),
    db.trip.count(),
    db.stop.count(),
    db.activity.count(),
    db.expense.count(),
    db.expense.aggregate({
      _sum: { amount: true },
    }),
    db.city.findMany({
      take: 6,
      orderBy: {
        stops: { _count: "desc" },
      },
      include: {
        _count: {
          select: { stops: true },
        },
      },
    }),
    db.trip.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        owner: {
          select: { name: true },
        },
      },
    }),
  ]);

  const totalExpensesAmount = Number(expenseAgg._sum.amount ?? 0);

  const popularCities = popularCitiesRaw.map((c) => ({
    id: c.id,
    name: c.name,
    country: c.country,
    stopsCount: c._count.stops,
  }));

  const recentTrips = recentTripsRaw.map((t) => ({
    id: t.id,
    name: t.name,
    ownerName: t.owner.name,
    startDate: t.startDate,
    createdAt: t.createdAt,
  }));

  return {
    totalUsers,
    totalTrips,
    totalStops,
    totalActivities,
    totalExpenses,
    totalExpensesAmount: Math.round(totalExpensesAmount * 100) / 100,
    popularCities,
    recentTrips,
  };
}

export async function getAdminUsersService(query: AdminUsersQuery) {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 20));
  const skip = (page - 1) * limit;

  const where = query.search
    ? {
        OR: [
          { name: { contains: query.search, mode: "insensitive" as const } },
          { email: { contains: query.search, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [users, total] = await Promise.all([
    db.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        language: true,
        createdAt: true,
        _count: {
          select: { trips: true },
        },
      },
    }),
    db.user.count({ where }),
  ]);

  return {
    items: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      language: u.language,
      createdAt: u.createdAt,
      tripsCount: u._count.trips,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
