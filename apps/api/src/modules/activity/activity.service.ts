import { httpStatus } from "../../constants/http.js";
import { db } from "../../lib/db.js";
import { AppError } from "../../middleware/error-handler.js";
import type { ActivityListQuery } from "./activity.schema.js";

export async function listActivitiesService(query: ActivityListQuery) {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 20));
  const skip = (page - 1) * limit;

  const where = {
    ...(query.cityId ? { cityId: query.cityId } : {}),
    ...(query.category
      ? { category: { equals: query.category, mode: "insensitive" as const } }
      : {}),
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
    db.activity.findMany({
      where,
      orderBy: { name: "asc" },
      skip,
      take: limit,
      include: {
        city: {
          select: {
            id: true,
            name: true,
            country: true,
          },
        },
      },
    }),
    db.activity.count({ where }),
  ]);

  return {
    items: items.map((a) => ({
      ...a,
      estimatedCost: Number(a.estimatedCost),
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getActivityByIdService(activityId: string) {
  const activity = await db.activity.findUnique({
    where: { id: activityId },
    include: {
      city: true,
    },
  });

  if (!activity) {
    throw new AppError("Activity not found.", httpStatus.notFound);
  }

  return {
    ...activity,
    estimatedCost: Number(activity.estimatedCost),
  };
}

export async function getActivityCategoriesService() {
  const categories = await db.activity.findMany({
    select: { category: true },
    distinct: ["category"],
    orderBy: { category: "asc" },
  });

  return categories.map((c) => c.category);
}
