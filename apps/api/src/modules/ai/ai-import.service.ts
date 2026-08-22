import { ExpenseCategory, Visibility } from "@prisma/client";
import { httpStatus } from "../../constants/http.js";
import { db } from "../../lib/db.js";
import { AppError } from "../../middleware/error-handler.js";
import { getFullItineraryService } from "../trip/trip.service.js";
import type { AiItineraryImportInput } from "@template/shared";

export async function importAiItineraryService(
  userId: string,
  payload: AiItineraryImportInput,
) {
  const tripStart = new Date(payload.startDate);
  const tripEnd = new Date(payload.endDate);

  if (tripStart > tripEnd) {
    throw new AppError(
      "Trip start date must be on or before end date.",
      httpStatus.badRequest,
    );
  }

  const createdTripId = await db.$transaction(async (tx) => {
    // 1. Create Trip
    const trip = await tx.trip.create({
      data: {
        ownerId: userId,
        name: payload.name.trim(),
        description: payload.description?.trim() ?? null,
        startDate: tripStart,
        endDate: tripEnd,
        coverImageUrl: payload.coverImageUrl ?? null,
        visibility: Visibility.private,
      },
    });

    // 2. Process Stops
    let stopOrder = 1;
    for (const stopInput of payload.stops) {
      const arrival = new Date(stopInput.arrivalDate);
      const departure = new Date(stopInput.departureDate);

      if (arrival > departure) {
        throw new AppError(
          `Stop ${stopInput.cityName} arrival date must be before departure date.`,
          httpStatus.badRequest,
        );
      }

      if (arrival < tripStart || departure > tripEnd) {
        throw new AppError(
          `Stop ${stopInput.cityName} dates must be within trip range (${tripStart.toISOString().slice(0, 10)} to ${tripEnd.toISOString().slice(0, 10)}).`,
          httpStatus.badRequest,
        );
      }

      // Find or create City
      let city = await tx.city.findFirst({
        where: {
          name: { equals: stopInput.cityName.trim(), mode: "insensitive" },
          country: { equals: stopInput.country.trim(), mode: "insensitive" },
        },
      });

      if (!city) {
        city = await tx.city.create({
          data: {
            name: stopInput.cityName.trim(),
            country: stopInput.country.trim(),
            region: stopInput.region?.trim() ?? null,
            costIndex: 3,
            popularity: 80,
          },
        });
      }

      const stop = await tx.stop.create({
        data: {
          tripId: trip.id,
          cityId: city.id,
          arrivalDate: arrival,
          departureDate: departure,
          order: stopInput.order ?? stopOrder++,
        },
      });

      // 3. Process Activities in Stop
      let activityOrder = 1;
      for (const actInput of stopInput.activities) {
        const actDate = new Date(actInput.date);
        if (actDate < arrival || actDate > departure) {
          throw new AppError(
            `Activity "${actInput.name}" date (${actDate.toISOString().slice(0, 10)}) must fall within stop dates (${arrival.toISOString().slice(0, 10)} to ${departure.toISOString().slice(0, 10)}).`,
            httpStatus.badRequest,
          );
        }

        // Find or create catalog activity
        let activity = await tx.activity.findFirst({
          where: {
            cityId: city.id,
            name: { equals: actInput.name.trim(), mode: "insensitive" },
          },
        });

        if (!activity) {
          activity = await tx.activity.create({
            data: {
              cityId: city.id,
              name: actInput.name.trim(),
              category: actInput.category.trim().toLowerCase() || "sightseeing",
              estimatedCost: actInput.cost ?? 0,
              durationMinutes: actInput.durationMinutes ?? null,
              description: actInput.description?.trim() ?? null,
            },
          });
        }

        await tx.plannedActivity.create({
          data: {
            tripId: trip.id,
            stopId: stop.id,
            activityId: activity.id,
            date: actDate,
            startTime: actInput.startTime ?? null,
            order: activityOrder++,
            cost:
              actInput.cost !== undefined
                ? actInput.cost
                : Number(activity.estimatedCost),
            notes: actInput.notes?.trim() ?? null,
          },
        });
      }
    }

    // 4. Process Expenses (if provided)
    if (payload.expenses && payload.expenses.length > 0) {
      for (const exp of payload.expenses) {
        await tx.expense.create({
          data: {
            tripId: trip.id,
            category: exp.category as ExpenseCategory,
            amount: exp.amount,
            date: exp.date ? new Date(exp.date) : null,
            note: exp.note?.trim() ?? null,
          },
        });
      }
    }

    return trip.id;
  });

  return getFullItineraryService(userId, createdTripId);
}
