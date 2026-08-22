import { httpStatus } from "../../constants/http.js";
import { db } from "../../lib/db.js";
import { AppError } from "../../middleware/error-handler.js";
import type { CityListQuery } from "./city.schema.js";

export async function listCitiesService(query: CityListQuery) {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 20));
  const skip = (page - 1) * limit;

  const where = {
    ...(query.country
      ? { country: { equals: query.country, mode: "insensitive" as const } }
      : {}),
    ...(query.region
      ? { region: { equals: query.region, mode: "insensitive" as const } }
      : {}),
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" as const } },
            {
              country: { contains: query.search, mode: "insensitive" as const },
            },
            {
              region: { contains: query.search, mode: "insensitive" as const },
            },
          ],
        }
      : {}),
  };

  let orderBy: Record<string, "asc" | "desc"> = { popularity: "desc" };
  if (query.sortBy === "costIndex") {
    orderBy = { costIndex: "asc" };
  } else if (query.sortBy === "name") {
    orderBy = { name: "asc" };
  }

  const [items, total] = await Promise.all([
    db.city.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        _count: {
          select: {
            activities: true,
            stops: true,
          },
        },
      },
    }),
    db.city.count({ where }),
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

export async function getCityByIdService(cityId: string) {
  const city = await db.city.findUnique({
    where: { id: cityId },
    include: {
      activities: {
        orderBy: { name: "asc" },
      },
      _count: {
        select: {
          stops: true,
          savedDestinations: true,
        },
      },
    },
  });

  if (!city) {
    throw new AppError("City not found.", httpStatus.notFound);
  }

  return city;
}
