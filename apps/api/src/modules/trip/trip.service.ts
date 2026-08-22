import crypto from "node:crypto";
import { Visibility } from "@prisma/client";
import { httpStatus } from "../../constants/http.js";
import { db } from "../../lib/db.js";
import { AppError } from "../../middleware/error-handler.js";
import { getBudgetSummaryService } from "../budget/budget.service.js";
import type {
  CreateTripInput,
  TripListQuery,
  UpdateTripInput,
} from "./trip.schema.js";
import type { DuplicateTripInput } from "@template/shared";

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

export async function getFullItineraryService(userId: string, tripId: string) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
    include: {
      stops: {
        orderBy: { order: "asc" },
        include: {
          city: true,
          plannedItems: {
            orderBy: [{ date: "asc" }, { order: "asc" }],
            include: {
              activity: true,
            },
          },
        },
      },
      plannedItems: {
        orderBy: [{ date: "asc" }, { order: "asc" }],
        include: {
          activity: true,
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

  // Calculate budget summary using the budget calculation engine
  const budget = await getBudgetSummaryService(userId, tripId);

  const durationDays = Math.max(
    1,
    Math.ceil(
      (trip.endDate.getTime() - trip.startDate.getTime()) /
        (1000 * 60 * 60 * 24),
    ) + 1,
  );

  // Construct day-by-day chronological itinerary timeline
  const days = [];
  const scheduledDaysSet = new Set<string>();
  const currentDate = new Date(trip.startDate);
  const tripEnd = new Date(trip.endDate);

  let dayIndex = 1;
  while (currentDate <= tripEnd) {
    const dateStr = currentDate.toISOString().slice(0, 10);
    const dayStart = new Date(`${dateStr}T00:00:00.000Z`);
    const dayEnd = new Date(`${dateStr}T23:59:59.999Z`);

    // Match stop covering this date
    const matchingStop = trip.stops.find((s) => {
      const sArr = new Date(s.arrivalDate);
      const sDep = new Date(s.departureDate);
      return dayStart <= sDep && dayEnd >= sArr;
    });

    // Match activities on this date
    const dayActivitiesRaw = trip.plannedItems.filter((item) => {
      const actDateStr = item.date.toISOString().slice(0, 10);
      return actDateStr === dateStr;
    });

    if (dayActivitiesRaw.length > 0) {
      scheduledDaysSet.add(dateStr);
    }

    const activities = dayActivitiesRaw.map((act) => ({
      id: act.id,
      tripId: act.tripId,
      stopId: act.stopId,
      activityId: act.activityId,
      date: act.date.toISOString(),
      startTime: act.startTime,
      order: act.order,
      cost: Number(act.cost),
      notes: act.notes,
      name: act.activity.name,
      category: act.activity.category,
      durationMinutes: act.activity.durationMinutes,
      imageUrl: act.activity.imageUrl,
    }));

    const totalDayCost = activities.reduce((sum, a) => sum + a.cost, 0);

    let stopData = null;
    let isFirstDayOfStop = false;
    let isLastDayOfStop = false;

    if (matchingStop) {
      const arrStr = matchingStop.arrivalDate.toISOString().slice(0, 10);
      const depStr = matchingStop.departureDate.toISOString().slice(0, 10);
      isFirstDayOfStop = arrStr === dateStr;
      isLastDayOfStop = depStr === dateStr;

      stopData = {
        id: matchingStop.id,
        cityId: matchingStop.cityId,
        cityName: matchingStop.city.name,
        country: matchingStop.city.country,
        region: matchingStop.city.region,
        costIndex: matchingStop.city.costIndex,
        arrivalDate: matchingStop.arrivalDate.toISOString(),
        departureDate: matchingStop.departureDate.toISOString(),
        order: matchingStop.order,
      };
    }

    const formattedDate = currentDate.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });

    days.push({
      date: dateStr,
      dayNumber: dayIndex,
      formattedDate,
      stop: stopData,
      activities,
      totalDayCost: Math.round(totalDayCost * 100) / 100,
      isFirstDayOfStop,
      isLastDayOfStop,
    });

    // Advance 1 day
    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    dayIndex++;
  }

  const stops = trip.stops.map((s) => {
    const arr = new Date(s.arrivalDate);
    const dep = new Date(s.departureDate);
    const daysCount = Math.max(
      1,
      Math.ceil((dep.getTime() - arr.getTime()) / (1000 * 60 * 60 * 24)) + 1,
    );

    return {
      id: s.id,
      tripId: s.tripId,
      cityId: s.cityId,
      arrivalDate: s.arrivalDate.toISOString(),
      departureDate: s.departureDate.toISOString(),
      order: s.order,
      daysCount,
      city: {
        id: s.city.id,
        name: s.city.name,
        country: s.city.country,
        region: s.city.region,
        costIndex: s.city.costIndex,
        popularity: s.city.popularity,
        description: s.city.description,
        imageUrl: s.city.imageUrl,
      },
      activitiesCount: s.plannedItems.length,
    };
  });

  return {
    trip: {
      id: trip.id,
      ownerId: trip.ownerId,
      name: trip.name,
      description: trip.description,
      startDate: trip.startDate,
      endDate: trip.endDate,
      coverImageUrl: trip.coverImageUrl,
      visibility: trip.visibility,
      shareSlug: trip.shareSlug,
      createdAt: trip.createdAt,
      updatedAt: trip.updatedAt,
      _count: trip._count,
    },
    durationDays,
    stops,
    days,
    budget,
    progress: {
      totalStops: trip.stops.length,
      totalActivities: trip.plannedItems.length,
      scheduledDays: scheduledDaysSet.size,
    },
  };
}

export async function generateShareSlugService(userId: string, tripId: string) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId) {
    throw new AppError(
      "You do not have permission to share this trip.",
      httpStatus.forbidden,
    );
  }

  let slug = trip.shareSlug;
  if (!slug) {
    slug = crypto.randomBytes(6).toString("hex");
  }

  const updated = await db.trip.update({
    where: { id: tripId },
    data: {
      shareSlug: slug,
      visibility: Visibility.public,
    },
  });

  return {
    tripId: updated.id,
    shareSlug: updated.shareSlug!,
    shareUrl: `/share/${updated.shareSlug}`,
    visibility: updated.visibility,
  };
}

export async function revokeShareSlugService(userId: string, tripId: string) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId) {
    throw new AppError(
      "You do not have permission to modify share settings for this trip.",
      httpStatus.forbidden,
    );
  }

  const updated = await db.trip.update({
    where: { id: tripId },
    data: {
      shareSlug: null,
      visibility: Visibility.private,
    },
  });

  return {
    tripId: updated.id,
    message: "Share link revoked. Trip is now private.",
    visibility: updated.visibility,
  };
}

export async function getPublicTripBySlugService(slug: string) {
  const trip = await db.trip.findUnique({
    where: { shareSlug: slug },
    include: {
      owner: {
        select: {
          name: true,
          photoUrl: true,
        },
      },
      stops: {
        orderBy: { order: "asc" },
        include: {
          city: true,
          plannedItems: {
            orderBy: [{ date: "asc" }, { order: "asc" }],
            include: {
              activity: true,
            },
          },
        },
      },
      plannedItems: {
        orderBy: [{ date: "asc" }, { order: "asc" }],
        include: {
          activity: true,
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

  if (!trip || trip.visibility === Visibility.private) {
    throw new AppError(
      "Shared trip not found or link has expired.",
      httpStatus.notFound,
    );
  }

  const fullItinerary = await getFullItineraryService(trip.ownerId, trip.id);

  return {
    ...fullItinerary,
    owner: {
      name: trip.owner.name,
      photoUrl: trip.owner.photoUrl,
    },
  };
}

export async function duplicateTripService(
  userId: string,
  sourceTripId: string,
  payload: DuplicateTripInput,
) {
  const sourceTrip = await db.trip.findUnique({
    where: { id: sourceTripId },
    include: {
      stops: {
        orderBy: { order: "asc" },
        include: {
          plannedItems: {
            orderBy: [{ date: "asc" }, { order: "asc" }],
          },
        },
      },
    },
  });

  if (!sourceTrip) {
    throw new AppError("Source trip not found.", httpStatus.notFound);
  }

  // Ensure access: User is owner OR source trip is public/shared
  if (
    sourceTrip.ownerId !== userId &&
    sourceTrip.visibility === Visibility.private
  ) {
    throw new AppError(
      "You do not have permission to copy this private trip.",
      httpStatus.forbidden,
    );
  }

  // Calculate date shift offset
  let shiftMs = 0;
  let newStartDate = new Date(sourceTrip.startDate);
  let newEndDate = new Date(sourceTrip.endDate);

  if (payload.startDate) {
    newStartDate = new Date(payload.startDate);
    shiftMs = newStartDate.getTime() - sourceTrip.startDate.getTime();
    newEndDate = new Date(sourceTrip.endDate.getTime() + shiftMs);
  }

  const newTripName = payload.name?.trim() || `${sourceTrip.name} (Copy)`;

  // Deep clone trip, stops, and planned activities in a single transaction
  const clonedTrip = await db.$transaction(async (tx) => {
    const createdTrip = await tx.trip.create({
      data: {
        ownerId: userId,
        name: newTripName,
        description: sourceTrip.description,
        startDate: newStartDate,
        endDate: newEndDate,
        coverImageUrl: sourceTrip.coverImageUrl,
        visibility: Visibility.private,
        shareSlug: null,
      },
    });

    for (const stop of sourceTrip.stops) {
      const stopArrival = new Date(stop.arrivalDate.getTime() + shiftMs);
      const stopDeparture = new Date(stop.departureDate.getTime() + shiftMs);

      const createdStop = await tx.stop.create({
        data: {
          tripId: createdTrip.id,
          cityId: stop.cityId,
          arrivalDate: stopArrival,
          departureDate: stopDeparture,
          order: stop.order,
        },
      });

      for (const planned of stop.plannedItems) {
        const itemDate = new Date(planned.date.getTime() + shiftMs);

        await tx.plannedActivity.create({
          data: {
            tripId: createdTrip.id,
            stopId: createdStop.id,
            activityId: planned.activityId,
            date: itemDate,
            startTime: planned.startTime,
            order: planned.order,
            cost: planned.cost,
            notes: planned.notes,
          },
        });
      }
    }

    return tx.trip.findUnique({
      where: { id: createdTrip.id },
      include: {
        stops: {
          orderBy: { order: "asc" },
          include: {
            city: true,
            plannedItems: {
              orderBy: [{ date: "asc" }, { order: "asc" }],
              include: { activity: true },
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
  });

  return clonedTrip;
}
