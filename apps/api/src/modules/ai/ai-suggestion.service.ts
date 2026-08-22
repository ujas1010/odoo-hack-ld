import { env } from "../../config/env.js";
import { httpStatus } from "../../constants/http.js";
import { db } from "../../lib/db.js";
import { AppError } from "../../middleware/error-handler.js";
import type {
  AiSuggestedActivityItem,
  AiSuggestionRequest,
  AiSuggestionResponse,
} from "@template/shared";

interface ActivityRecord {
  id: string;
  cityId: string;
  name: string;
  category: string;
  estimatedCost: unknown;
  durationMinutes: number | null;
  description: string | null;
  imageUrl: string | null;
}

interface CityWithActivities {
  id: string;
  name: string;
  country: string;
  region: string | null;
  costIndex: number | null;
  popularity: number | null;
  description: string | null;
  imageUrl: string | null;
  activities: ActivityRecord[];
}

interface StopWithCity {
  id: string;
  tripId: string;
  cityId: string;
  arrivalDate: Date;
  departureDate: Date;
  order: number;
  city: CityWithActivities;
}

interface TripWithStops {
  id: string;
  name: string;
  ownerId: string;
  stops: StopWithCity[];
}

export async function generateAiSuggestionsService(
  userId: string,
  tripId: string,
  payload: AiSuggestionRequest,
): Promise<AiSuggestionResponse> {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
    include: {
      stops: {
        orderBy: { order: "asc" },
        include: {
          city: {
            include: {
              activities: true,
            },
          },
        },
      },
    },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId) {
    throw new AppError(
      "You do not have permission to generate suggestions for this trip.",
      httpStatus.forbidden,
    );
  }

  if (trip.stops.length === 0) {
    throw new AppError(
      "Add at least one city stop to your trip before requesting AI suggestions.",
      httpStatus.badRequest,
    );
  }

  const typedTrip = trip as unknown as TripWithStops;

  // Attempt Gemini API if key is present
  if (env.GEMINI_API_KEY) {
    try {
      const geminiResult = await callGeminiSuggestionApi(typedTrip, payload);
      if (geminiResult && geminiResult.length > 0) {
        return {
          tripId: typedTrip.id,
          tripName: typedTrip.name,
          model: "gemini-1.5-flash",
          suggestionsCount: geminiResult.length,
          suggestions: geminiResult,
        };
      }
    } catch {
      // Fallback silently to rule-based engine on any network or API error
    }
  }

  // Intelligent Catalog Rule-Based Engine
  const suggestions = generateRuleBasedSuggestions(typedTrip, payload);

  return {
    tripId: typedTrip.id,
    tripName: typedTrip.name,
    model: "globetrotter-smart-scheduler",
    suggestionsCount: suggestions.length,
    suggestions,
  };
}

function generateRuleBasedSuggestions(
  trip: TripWithStops,
  payload: AiSuggestionRequest,
): AiSuggestedActivityItem[] {
  const suggestions: AiSuggestedActivityItem[] = [];
  const maxPerDay =
    payload.pace === "relaxed" ? 2 : payload.pace === "fast" ? 4 : 3;
  const preferredTimes = ["09:30", "14:00", "17:30", "20:00"];

  for (const stop of trip.stops) {
    const city = stop.city;
    if (!city || !city.activities || city.activities.length === 0) continue;

    // Filter by interests or all
    const normalizedInterests = (payload.interests || []).map((i) =>
      i.toLowerCase().trim(),
    );
    const matchedActivities = city.activities.filter(
      (act) =>
        normalizedInterests.length === 0 ||
        normalizedInterests.includes(act.category.toLowerCase().trim()),
    );

    const availableActivities =
      matchedActivities.length > 0 ? matchedActivities : city.activities;

    // Iterate across each day in the stop
    const currentDate = new Date(stop.arrivalDate);
    const stopEnd = new Date(stop.departureDate);

    let actIndex = 0;
    while (currentDate <= stopEnd) {
      const dateStr = currentDate.toISOString().slice(0, 10);

      for (let slot = 0; slot < maxPerDay; slot++) {
        if (availableActivities.length === 0) break;
        const act = availableActivities[actIndex % availableActivities.length];
        actIndex++;

        if (!act) continue;

        suggestions.push({
          stopId: stop.id,
          cityName: city.name,
          activityId: act.id,
          activityName: act.name,
          category: act.category,
          date: dateStr,
          startTime: preferredTimes[slot % preferredTimes.length] ?? "10:00",
          estimatedCost: Number(act.estimatedCost),
          durationMinutes: act.durationMinutes,
          reason: `Top recommended ${act.category} activity in ${city.name} aligned with your ${payload.pace} pace preference.`,
          imageUrl: act.imageUrl,
        });
      }

      currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    }
  }

  return suggestions;
}

interface GeminiCandidate {
  content?: {
    parts?: Array<{ text?: string }>;
  };
}

interface GeminiApiResponse {
  candidates?: GeminiCandidate[];
}

async function callGeminiSuggestionApi(
  trip: TripWithStops,
  payload: AiSuggestionRequest,
): Promise<AiSuggestedActivityItem[] | null> {
  const citiesSummary = trip.stops.map((s) => ({
    stopId: s.id,
    cityName: s.city.name,
    arrivalDate: s.arrivalDate.toISOString().slice(0, 10),
    departureDate: s.departureDate.toISOString().slice(0, 10),
    activitiesCatalog: s.city.activities.map((a) => ({
      id: a.id,
      name: a.name,
      category: a.category,
      estimatedCost: Number(a.estimatedCost),
      durationMinutes: a.durationMinutes,
    })),
  }));

  const prompt = `You are a travel itinerary optimizer for GlobeTrotter. Given the user's trip details and city activities catalog:
${JSON.stringify({ tripName: trip.name, pace: payload.pace, interests: payload.interests, cities: citiesSummary }, null, 2)}

Select and distribute activities across the stop dates with realistic times (HH:MM format).
Return ONLY a valid JSON array matching this structure:
[
  {
    "stopId": "string",
    "cityName": "string",
    "activityId": "string",
    "activityName": "string",
    "category": "string",
    "date": "YYYY-MM-DD",
    "startTime": "HH:MM",
    "estimatedCost": number,
    "durationMinutes": number,
    "reason": "short explanation"
  }
]`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.GEMINI_API_KEY}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) return null;

  const data = (await response.json()) as GeminiApiResponse;
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  const parsed = JSON.parse(text) as unknown;
  if (!Array.isArray(parsed)) return null;

  return parsed as AiSuggestedActivityItem[];
}
