import { Visibility } from "@prisma/client";
import { httpStatus } from "../../constants/http.js";
import { db } from "../../lib/db.js";
import { AppError } from "../../middleware/error-handler.js";
import type {
  CreateTripInput,
  TripListQuery,
  UpdateTripInput,
} from "./trip.schema.js";

export async function createTripService(
  userId: string,
  payload: CreateTripInput,
) {
  const startDate = new Date(payload.startDate);
  const endDate = new Date(payload.endDate);

  if (startDate > endDate) {
    throw new AppError(
      "Start date must be on or before end date.",
      httpStatus.badRequest,
    );
  }

  const trip = await db.trip.create({
    data: {
      ownerId: userId,
      name: payload.name.trim(),
      description: payload.description?.trim() ?? null,
      startDate,
      endDate,
      coverImageUrl: payload.coverImageUrl ?? null,
      visibility: (payload.visibility as Visibility) ?? Visibility.private,
    },
    include: {
      _count: {
        select: {
          stops: true,
          plannedItems: true,
          expenses: true,
        },
      },
    },
  });

  return trip;
}

export async function listTripsService(userId: string, query: TripListQuery) {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 20));
  const skip = (page - 1) * limit;

  const where = {
    ownerId: userId,
    ...(query.visibility ? { visibility: query.visibility as Visibility } : {}),
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" as const } },
            {
              description: {
                contains: query.search,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    db.trip.findMany({
      where,
      orderBy: { startDate: "desc" },
      skip,
      take: limit,
      include: {
        _count: {
          select: {
            stops: true,
            plannedItems: true,
            expenses: true,
          },
        },
        stops: {
          orderBy: { order: "asc" },
          take: 3,
          include: {
            city: {
              select: {
                id: true,
                name: true,
                country: true,
              },
            },
          },
        },
      },
    }),
    db.trip.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getTripByIdService(userId: string, tripId: string) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
    include: {
      stops: {
        orderBy: { order: "asc" },
        include: {
          city: true,
          _count: {
            select: {
              plannedItems: true,
            },
          },
        },
      },
      _count: {
        select: {
          stops: true,
          plannedItems: true,
          expenses: true,
        },
      },
    },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId && trip.visibility !== Visibility.public) {
    throw new AppError(
      "You do not have permission to view this trip.",
      httpStatus.forbidden,
    );
  }

  return trip;
}

export async function updateTripService(
  userId: string,
  tripId: string,
  payload: UpdateTripInput,
) {
  const existing = await db.trip.findUnique({
    where: { id: tripId },
    include: { stops: true },
  });

  if (!existing) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (existing.ownerId !== userId) {
    throw new AppError(
      "You do not have permission to modify this trip.",
      httpStatus.forbidden,
    );
  }

  const newStartDate = payload.startDate
    ? new Date(payload.startDate)
    : existing.startDate;
  const newEndDate = payload.endDate
    ? new Date(payload.endDate)
    : existing.endDate;

  if (newStartDate > newEndDate) {
    throw new AppError(
      "Start date must be on or before end date.",
      httpStatus.badRequest,
    );
  }

  // Invariant validation: Ensure existing stops still fit within the adjusted trip dates
  if (existing.stops.length > 0 && (payload.startDate || payload.endDate)) {
    for (const stop of existing.stops) {
      if (stop.arrivalDate < newStartDate || stop.departureDate > newEndDate) {
        throw new AppError(
          `Cannot update trip dates: Stop dates (${stop.arrivalDate.toISOString().slice(0, 10)} to ${stop.departureDate.toISOString().slice(0, 10)}) would fall outside the new trip range (${newStartDate.toISOString().slice(0, 10)} to ${newEndDate.toISOString().slice(0, 10)}). Please adjust the stops first.`,
          httpStatus.badRequest,
        );
      }
    }
  }

  const updated = await db.trip.update({
    where: { id: tripId },
    data: {
      ...(payload.name !== undefined ? { name: payload.name.trim() } : {}),
      ...(payload.description !== undefined
        ? { description: payload.description?.trim() ?? null }
        : {}),
      ...(payload.startDate !== undefined ? { startDate: newStartDate } : {}),
      ...(payload.endDate !== undefined ? { endDate: newEndDate } : {}),
      ...(payload.coverImageUrl !== undefined
        ? { coverImageUrl: payload.coverImageUrl }
        : {}),
      ...(payload.visibility !== undefined
        ? { visibility: payload.visibility as Visibility }
        : {}),
    },
    include: {
      stops: {
        orderBy: { order: "asc" },
        include: { city: true },
      },
      _count: {
        select: {
          stops: true,
          plannedItems: true,
          expenses: true,
        },
      },
    },
  });

  return updated;
}

export async function deleteTripService(userId: string, tripId: string) {
  const existing = await db.trip.findUnique({
    where: { id: tripId },
  });

  if (!existing) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (existing.ownerId !== userId) {
    throw new AppError(
      "You do not have permission to delete this trip.",
      httpStatus.forbidden,
    );
  }

  await db.trip.delete({
    where: { id: tripId },
  });

  return { message: "Trip deleted successfully." };
}

export async function getTripSummaryService(userId: string, tripId: string) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
    include: {
      stops: {
        include: { city: true },
        orderBy: { order: "asc" },
      },
      plannedItems: {
        select: { cost: true },
      },
      expenses: {
        select: { amount: true, category: true },
      },
    },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId && trip.visibility !== Visibility.public) {
    throw new AppError(
      "You do not have permission to access this trip summary.",
      httpStatus.forbidden,
    );
  }

  const durationDays = Math.max(
    1,
    Math.ceil(
      (trip.endDate.getTime() - trip.startDate.getTime()) /
        (1000 * 60 * 60 * 24),
    ) + 1,
  );

  let totalExpenses = 0;
  for (const exp of trip.expenses) {
    totalExpenses += Number(exp.amount);
  }

  let totalActivitiesCost = 0;
  for (const act of trip.plannedItems) {
    totalActivitiesCost += Number(act.cost);
  }

  const totalCost = totalExpenses + totalActivitiesCost;

  return {
    id: trip.id,
    name: trip.name,
    startDate: trip.startDate,
    endDate: trip.endDate,
    durationDays,
    visibility: trip.visibility,
    stopsCount: trip.stops.length,
    cities: trip.stops.map((s) => s.city.name),
    activitiesCount: trip.plannedItems.length,
    expensesCount: trip.expenses.length,
    totalCost: Math.round(totalCost * 100) / 100,
    dailyAverageCost: Math.round((totalCost / durationDays) * 100) / 100,
  };
}
