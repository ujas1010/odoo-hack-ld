import { httpStatus } from "../../constants/http.js";
import { db } from "../../lib/db.js";
import { AppError } from "../../middleware/error-handler.js";
import type {
  AddPlannedActivityInput,
  BatchItineraryImportInput,
  ReorderPlannedActivitiesInput,
  UpdatePlannedActivityInput,
} from "@template/shared";

export async function listPlannedActivitiesService(
  userId: string,
  tripId: string,
  stopId: string,
) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId && trip.visibility !== "public") {
    throw new AppError(
      "You do not have permission to view this itinerary.",
      httpStatus.forbidden,
    );
  }

  const stop = await db.stop.findUnique({
    where: { id: stopId },
  });

  if (!stop || stop.tripId !== tripId) {
    throw new AppError("Stop not found in this trip.", httpStatus.notFound);
  }

  const items = await db.plannedActivity.findMany({
    where: { stopId },
    orderBy: [{ date: "asc" }, { order: "asc" }],
    include: {
      activity: true,
    },
  });

  return items.map((item) => ({
    ...item,
    cost: Number(item.cost),
    activity: {
      ...item.activity,
      estimatedCost: Number(item.activity.estimatedCost),
    },
  }));
}

export async function addPlannedActivityService(
  userId: string,
  tripId: string,
  stopId: string,
  payload: AddPlannedActivityInput,
) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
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

  const stop = await db.stop.findUnique({
    where: { id: stopId },
    include: { city: true },
  });

  if (!stop || stop.tripId !== tripId) {
    throw new AppError("Stop not found in this trip.", httpStatus.notFound);
  }

  const activity = await db.activity.findUnique({
    where: { id: payload.activityId },
    include: { city: true },
  });

  if (!activity) {
    throw new AppError("Activity not found in catalog.", httpStatus.notFound);
  }

  // Invariant 1: Activity must belong to the same city as the stop
  if (activity.cityId !== stop.cityId) {
    throw new AppError(
      `Cannot schedule activity: "${activity.name}" is located in ${activity.city.name}, which does not match stop destination ${stop.city.name}.`,
      httpStatus.badRequest,
    );
  }

  // Invariant 2: Activity date must fall within stop arrival and departure range
  const scheduledDate = new Date(payload.date);
  if (scheduledDate < stop.arrivalDate || scheduledDate > stop.departureDate) {
    throw new AppError(
      `Activity date (${scheduledDate.toISOString().slice(0, 10)}) must fall within the stop date range (${stop.arrivalDate.toISOString().slice(0, 10)} to ${stop.departureDate.toISOString().slice(0, 10)}).`,
      httpStatus.badRequest,
    );
  }

  const cost =
    payload.cost !== undefined ? payload.cost : Number(activity.estimatedCost);

  // If order not explicitly provided, find max order for that day
  let order = payload.order;
  if (order === undefined) {
    const dayItems = await db.plannedActivity.findMany({
      where: {
        stopId,
        date: scheduledDate,
      },
    });
    const maxOrder = dayItems.reduce((max, i) => Math.max(max, i.order), 0);
    order = maxOrder + 1;
  }

  const planned = await db.plannedActivity.create({
    data: {
      tripId,
      stopId,
      activityId: payload.activityId,
      date: scheduledDate,
      startTime: payload.startTime ?? null,
      order,
      cost,
      notes: payload.notes?.trim() ?? null,
    },
    include: {
      activity: true,
    },
  });

  return {
    ...planned,
    cost: Number(planned.cost),
    activity: {
      ...planned.activity,
      estimatedCost: Number(planned.activity.estimatedCost),
    },
  };
}

export async function updatePlannedActivityService(
  userId: string,
  tripId: string,
  stopId: string,
  plannedActivityId: string,
  payload: UpdatePlannedActivityInput,
) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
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

  const stop = await db.stop.findUnique({
    where: { id: stopId },
  });

  if (!stop || stop.tripId !== tripId) {
    throw new AppError("Stop not found in this trip.", httpStatus.notFound);
  }

  const planned = await db.plannedActivity.findUnique({
    where: { id: plannedActivityId },
  });

  if (!planned || planned.stopId !== stopId) {
    throw new AppError(
      "Planned activity not found in this stop.",
      httpStatus.notFound,
    );
  }

  const newDate = payload.date ? new Date(payload.date) : planned.date;

  if (newDate < stop.arrivalDate || newDate > stop.departureDate) {
    throw new AppError(
      `Activity date (${newDate.toISOString().slice(0, 10)}) must fall within the stop date range (${stop.arrivalDate.toISOString().slice(0, 10)} to ${stop.departureDate.toISOString().slice(0, 10)}).`,
      httpStatus.badRequest,
    );
  }

  const updated = await db.plannedActivity.update({
    where: { id: plannedActivityId },
    data: {
      ...(payload.date ? { date: newDate } : {}),
      ...(payload.startTime !== undefined
        ? { startTime: payload.startTime }
        : {}),
      ...(payload.order !== undefined ? { order: payload.order } : {}),
      ...(payload.cost !== undefined ? { cost: payload.cost } : {}),
      ...(payload.notes !== undefined
        ? { notes: payload.notes?.trim() ?? null }
        : {}),
    },
    include: {
      activity: true,
    },
  });

  return {
    ...updated,
    cost: Number(updated.cost),
    activity: {
      ...updated.activity,
      estimatedCost: Number(updated.activity.estimatedCost),
    },
  };
}

export async function deletePlannedActivityService(
  userId: string,
  tripId: string,
  stopId: string,
  plannedActivityId: string,
) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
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

  const planned = await db.plannedActivity.findUnique({
    where: { id: plannedActivityId },
  });

  if (!planned || planned.stopId !== stopId) {
    throw new AppError(
      "Planned activity not found in this stop.",
      httpStatus.notFound,
    );
  }

  await db.plannedActivity.delete({
    where: { id: plannedActivityId },
  });

  return { message: "Planned activity removed from stop." };
}

export async function reorderPlannedActivitiesService(
  userId: string,
  tripId: string,
  stopId: string,
  payload: ReorderPlannedActivitiesInput,
) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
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

  const stopItems = await db.plannedActivity.findMany({
    where: { stopId },
    select: { id: true },
  });

  const stopItemIds = new Set(stopItems.map((i) => i.id));

  for (const item of payload.items) {
    if (!stopItemIds.has(item.id)) {
      throw new AppError(
        `Planned activity ID ${item.id} does not belong to this stop.`,
        httpStatus.badRequest,
      );
    }
  }

  await db.$transaction(
    payload.items.map((item) =>
      db.plannedActivity.update({
        where: { id: item.id },
        data: { order: item.order },
      }),
    ),
  );

  const updatedItems = await db.plannedActivity.findMany({
    where: { stopId },
    orderBy: [{ date: "asc" }, { order: "asc" }],
    include: { activity: true },
  });

  return updatedItems.map((item) => ({
    ...item,
    cost: Number(item.cost),
    activity: {
      ...item.activity,
      estimatedCost: Number(item.activity.estimatedCost),
    },
  }));
}

export async function batchImportItineraryService(
  userId: string,
  tripId: string,
  payload: BatchItineraryImportInput,
) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
    include: {
      stops: {
        include: { city: true },
      },
    },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId) {
    throw new AppError(
      "You do not have permission to import activities into this trip.",
      httpStatus.forbidden,
    );
  }

  const stopsMap = new Map(trip.stops.map((s) => [s.id, s]));
  const createdItems = [];
  const rejected = [];

  for (const item of payload.items) {
    const stop = stopsMap.get(item.stopId);
    if (!stop) {
      rejected.push({
        item,
        reason: `Stop ID ${item.stopId} does not belong to this trip.`,
      });
      continue;
    }

    const activity = await db.activity.findUnique({
      where: { id: item.activityId },
      include: { city: true },
    });

    if (!activity) {
      rejected.push({
        item,
        reason: `Activity ID ${item.activityId} not found in catalog.`,
      });
      continue;
    }

    if (activity.cityId !== stop.cityId) {
      rejected.push({
        item,
        reason: `Activity "${activity.name}" is in ${activity.city.name}, which does not match stop destination ${stop.city.name}.`,
      });
      continue;
    }

    const scheduledDate = new Date(item.date);
    if (
      scheduledDate < stop.arrivalDate ||
      scheduledDate > stop.departureDate
    ) {
      rejected.push({
        item,
        reason: `Date (${scheduledDate.toISOString().slice(0, 10)}) falls outside stop range (${stop.arrivalDate.toISOString().slice(0, 10)} to ${stop.departureDate.toISOString().slice(0, 10)}).`,
      });
      continue;
    }

    const dayItems = await db.plannedActivity.findMany({
      where: {
        stopId: stop.id,
        date: scheduledDate,
      },
    });
    const maxOrder = dayItems.reduce((max, i) => Math.max(max, i.order), 0);

    const cost =
      item.cost !== undefined ? item.cost : Number(activity.estimatedCost);

    const planned = await db.plannedActivity.create({
      data: {
        tripId,
        stopId: stop.id,
        activityId: activity.id,
        date: scheduledDate,
        startTime: item.startTime ?? null,
        order: maxOrder + 1,
        cost,
        notes: item.notes?.trim() ?? null,
      },
      include: {
        activity: true,
      },
    });

    createdItems.push({
      ...planned,
      cost: Number(planned.cost),
      activity: {
        ...planned.activity,
        estimatedCost: Number(planned.activity.estimatedCost),
      },
    });
  }

  return {
    importedCount: createdItems.length,
    items: createdItems,
    rejected,
  };
}
