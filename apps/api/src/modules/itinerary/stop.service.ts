import { httpStatus } from "../../constants/http.js";
import { db } from "../../lib/db.js";
import { AppError } from "../../middleware/error-handler.js";
import type {
  AddStopInput,
  ReorderStopsInput,
  UpdateStopInput,
} from "@template/shared";

export async function listStopsService(userId: string, tripId: string) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId && trip.visibility !== "public") {
    throw new AppError(
      "You do not have permission to view stops for this trip.",
      httpStatus.forbidden,
    );
  }

  const stops = await db.stop.findMany({
    where: { tripId },
    orderBy: { order: "asc" },
    include: {
      city: true,
      _count: {
        select: {
          plannedItems: true,
        },
      },
    },
  });

  return stops;
}

export async function addStopService(
  userId: string,
  tripId: string,
  payload: AddStopInput,
) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
    include: { stops: true },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId) {
    throw new AppError(
      "You do not have permission to add stops to this trip.",
      httpStatus.forbidden,
    );
  }

  const city = await db.city.findUnique({
    where: { id: payload.cityId },
  });

  if (!city) {
    throw new AppError("Selected city does not exist.", httpStatus.notFound);
  }

  const arrivalDate = new Date(payload.arrivalDate);
  const departureDate = new Date(payload.departureDate);

  if (arrivalDate > departureDate) {
    throw new AppError(
      "Arrival date must be on or before departure date.",
      httpStatus.badRequest,
    );
  }

  // Invariant 1: Stop dates must fall within Trip date range
  if (arrivalDate < trip.startDate || departureDate > trip.endDate) {
    throw new AppError(
      `Stop dates (${arrivalDate.toISOString().slice(0, 10)} to ${departureDate.toISOString().slice(0, 10)}) must fall within the trip date range (${trip.startDate.toISOString().slice(0, 10)} to ${trip.endDate.toISOString().slice(0, 10)}).`,
      httpStatus.badRequest,
    );
  }

  // Invariant 2: Stop dates must not overlap with any existing stops in the same trip
  for (const existing of trip.stops) {
    const exArrival = new Date(existing.arrivalDate);
    const exDeparture = new Date(existing.departureDate);

    // Overlap condition: arrival <= existing.departure && departure >= existing.arrival
    if (arrivalDate <= exDeparture && departureDate >= exArrival) {
      throw new AppError(
        `Stop dates (${arrivalDate.toISOString().slice(0, 10)} to ${departureDate.toISOString().slice(0, 10)}) overlap with an existing stop (${exArrival.toISOString().slice(0, 10)} to ${exDeparture.toISOString().slice(0, 10)}).`,
        httpStatus.badRequest,
      );
    }
  }

  const maxOrder = trip.stops.reduce((max, s) => Math.max(max, s.order), 0);
  const order = payload.order ?? maxOrder + 1;

  const stop = await db.stop.create({
    data: {
      tripId,
      cityId: payload.cityId,
      arrivalDate,
      departureDate,
      order,
    },
    include: {
      city: true,
      _count: {
        select: {
          plannedItems: true,
        },
      },
    },
  });

  return stop;
}

export async function updateStopService(
  userId: string,
  tripId: string,
  stopId: string,
  payload: UpdateStopInput,
) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
    include: { stops: true },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId) {
    throw new AppError(
      "You do not have permission to modify this trip.",
      httpStatus.forbidden,
    );
  }

  const stop = trip.stops.find((s) => s.id === stopId);
  if (!stop) {
    throw new AppError("Stop not found in this trip.", httpStatus.notFound);
  }

  if (payload.cityId) {
    const city = await db.city.findUnique({ where: { id: payload.cityId } });
    if (!city) {
      throw new AppError("Selected city does not exist.", httpStatus.notFound);
    }
  }

  const newArrival = payload.arrivalDate
    ? new Date(payload.arrivalDate)
    : stop.arrivalDate;
  const newDeparture = payload.departureDate
    ? new Date(payload.departureDate)
    : stop.departureDate;

  if (newArrival > newDeparture) {
    throw new AppError(
      "Arrival date must be on or before departure date.",
      httpStatus.badRequest,
    );
  }

  // Validate date range vs trip
  if (newArrival < trip.startDate || newDeparture > trip.endDate) {
    throw new AppError(
      `Stop dates (${newArrival.toISOString().slice(0, 10)} to ${newDeparture.toISOString().slice(0, 10)}) must fall within the trip date range (${trip.startDate.toISOString().slice(0, 10)} to ${trip.endDate.toISOString().slice(0, 10)}).`,
      httpStatus.badRequest,
    );
  }

  // Validate non-overlap with sibling stops
  for (const sibling of trip.stops) {
    if (sibling.id === stopId) continue;
    const sibArrival = new Date(sibling.arrivalDate);
    const sibDeparture = new Date(sibling.departureDate);

    if (newArrival <= sibDeparture && newDeparture >= sibArrival) {
      throw new AppError(
        `Stop dates (${newArrival.toISOString().slice(0, 10)} to ${newDeparture.toISOString().slice(0, 10)}) overlap with sibling stop (${sibArrival.toISOString().slice(0, 10)} to ${sibDeparture.toISOString().slice(0, 10)}).`,
        httpStatus.badRequest,
      );
    }
  }

  // Validate that existing planned activities within this stop are not orphaned outside the new dates
  if (payload.arrivalDate || payload.departureDate) {
    const plannedActivities = await db.plannedActivity.findMany({
      where: { stopId },
    });

    for (const act of plannedActivities) {
      if (act.date < newArrival || act.date > newDeparture) {
        throw new AppError(
          `Cannot update stop dates: Planned activity on ${act.date.toISOString().slice(0, 10)} would fall outside the adjusted stop dates (${newArrival.toISOString().slice(0, 10)} to ${newDeparture.toISOString().slice(0, 10)}). Please reschedule the activity first.`,
          httpStatus.badRequest,
        );
      }
    }
  }

  const updated = await db.stop.update({
    where: { id: stopId },
    data: {
      ...(payload.cityId ? { cityId: payload.cityId } : {}),
      ...(payload.arrivalDate ? { arrivalDate: newArrival } : {}),
      ...(payload.departureDate ? { departureDate: newDeparture } : {}),
      ...(payload.order !== undefined ? { order: payload.order } : {}),
    },
    include: {
      city: true,
      _count: {
        select: {
          plannedItems: true,
        },
      },
    },
  });

  return updated;
}

export async function deleteStopService(
  userId: string,
  tripId: string,
  stopId: string,
) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
    include: { stops: { orderBy: { order: "asc" } } },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId) {
    throw new AppError(
      "You do not have permission to delete stops from this trip.",
      httpStatus.forbidden,
    );
  }

  const stop = trip.stops.find((s) => s.id === stopId);
  if (!stop) {
    throw new AppError("Stop not found in this trip.", httpStatus.notFound);
  }

  await db.$transaction(async (tx) => {
    // Delete the stop (Prisma cascades to planned activities)
    await tx.stop.delete({
      where: { id: stopId },
    });

    // Re-index remaining stops: 1, 2, 3...
    const remainingStops = trip.stops.filter((s) => s.id !== stopId);
    for (let i = 0; i < remainingStops.length; i++) {
      const s = remainingStops[i];
      if (s && s.order !== i + 1) {
        await tx.stop.update({
          where: { id: s.id },
          data: { order: i + 1 },
        });
      }
    }
  });

  return { message: "Stop deleted successfully." };
}

export async function reorderStopsService(
  userId: string,
  tripId: string,
  payload: ReorderStopsInput,
) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
    include: { stops: true },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId) {
    throw new AppError(
      "You do not have permission to reorder stops in this trip.",
      httpStatus.forbidden,
    );
  }

  const tripStopIds = new Set(trip.stops.map((s) => s.id));

  for (const item of payload.stops) {
    if (!tripStopIds.has(item.id)) {
      throw new AppError(
        `Stop with ID ${item.id} does not belong to this trip.`,
        httpStatus.badRequest,
      );
    }
  }

  await db.$transaction(
    payload.stops.map((item) =>
      db.stop.update({
        where: { id: item.id },
        data: { order: item.order },
      }),
    ),
  );

  const updatedStops = await db.stop.findMany({
    where: { tripId },
    orderBy: { order: "asc" },
    include: { city: true },
  });

  return updatedStops;
}
