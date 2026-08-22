import { env } from "../../config/env.js";
import { httpStatus } from "../../constants/http.js";
import { db } from "../../lib/db.js";
import { AppError } from "../../middleware/error-handler.js";
import type {
  AssistantChatRequest,
  AssistantChatResponse,
} from "@template/shared";

const NOT_CONFIGURED_REPLY =
  "⚠️ The AI assistant isn't configured yet. Add an OPENROUTER_API_KEY to the server's .env file (get one at openrouter.ai/keys) and restart the API to enable me.";

/**
 * Build a compact, factual snapshot of the signed-in user's travel data so the
 * LLM can answer questions grounded in real information rather than guessing.
 */
async function buildUserContext(userId: string): Promise<string> {
  const [user, trips, savedCount, cities] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: { name: true, language: true },
    }),
    db.trip.findMany({
      where: { ownerId: userId },
      orderBy: { startDate: "asc" },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        visibility: true,
        description: true,
        _count: { select: { stops: true, plannedItems: true, expenses: true } },
        expenses: { select: { amount: true } },
        plannedItems: { select: { cost: true } },
        stops: {
          orderBy: { order: "asc" },
          select: { city: { select: { name: true, country: true } } },
        },
      },
    }),
    db.savedDestination.count({ where: { userId } }),
    db.city.findMany({
      orderBy: { popularity: "desc" },
      take: 16,
      select: { name: true, country: true, costIndex: true },
    }),
  ]);

  const tripLines = trips.map((t) => {
    const budget =
      t.expenses.reduce((s, e) => s + Number(e.amount), 0) +
      t.plannedItems.reduce((s, p) => s + Number(p.cost), 0);
    const route =
      t.stops.map((s) => s.city.name).join(" → ") || "no cities added yet";
    return `- "${t.name}" (${t.startDate.toISOString().slice(0, 10)} to ${t.endDate.toISOString().slice(0, 10)}), ${t.visibility}, route: ${route}, ${t._count.stops} stops, ${t._count.plannedItems} activities, estimated budget ₹${Math.round(budget)}`;
  });

  const cityLines = cities.map(
    (c) => `${c.name}, ${c.country} (cost tier ${c.costIndex ?? "?"}/5)`,
  );

  return [
    `User name: ${user?.name ?? "Traveler"}.`,
    `They have ${trips.length} trip(s) and ${savedCount} saved destination(s).`,
    trips.length > 0
      ? `Their trips:\n${tripLines.join("\n")}`
      : "They have no trips yet.",
    `Popular cities available in the catalog: ${cityLines.join("; ")}.`,
  ].join("\n\n");
}

function buildSystemPrompt(userContext: string, route?: string): string {
  return `You are "Trip Copilot", the friendly in-app assistant for GlobeTrotter, a multi-city travel-planning web app. Currency everywhere is Indian Rupees (₹).

Your job: understand the user's question and answer helpfully using ONLY the app knowledge and the user's data below. Keep answers short and conversational (2-5 sentences, use a short numbered list for step-by-step how-to). If you don't have the data to answer, say so briefly. Never invent trips, prices, or features that aren't described here.

HOW THE APP WORKS:
- My Trips: create/edit trips (name, dates, cover image) and see all journeys.
- Itinerary Builder (a trip's "Builder" tab): add city stops, set arrival/departure dates, reorder the route, and schedule activities into each stop.
- Activities: added inside a stop from a curated catalog with a category, time, and cost.
- Budget (a trip's "Budget" tab): live total combining planned-activity costs + manual expenses, broken down by category, all in ₹.
- Timeline & Calendar tabs: chronological and month/day views of a trip.
- Explore Destinations: browse the global city catalog, see cost tiers, and bookmark cities (saved destinations appear in Settings).
- AI Ideas (inside a trip): generates suggested activities from interests & pace.
- Settings & Profile: name, avatar, language, password, saved destinations.

WHEN RELEVANT, tell the user which screen to use (e.g. "open the Builder tab of your trip"). Do not output raw URLs.

USER'S CURRENT DATA:
${userContext}
${route ? `\nThe user is currently on the "${route}" screen.` : ""}`;
}

interface OpenRouterResponse {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
}

export async function assistantChatService(
  userId: string,
  payload: AssistantChatRequest,
): Promise<AssistantChatResponse> {
  if (!env.OPENROUTER_API_KEY) {
    return {
      reply: NOT_CONFIGURED_REPLY,
      model: "unconfigured",
      configured: false,
    };
  }

  const userContext = await buildUserContext(userId);
  const systemPrompt = buildSystemPrompt(userContext, payload.context?.route);

  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...(payload.history ?? []).map((m) => ({
      role: m.role,
      content: m.content,
    })),
    { role: "user" as const, content: payload.message },
  ];

  let response: Response;
  try {
    response = await fetch(`${env.OPENROUTER_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": env.OPENROUTER_APP_URL,
        "X-Title": env.OPENROUTER_APP_NAME,
      },
      body: JSON.stringify({
        model: env.OPENROUTER_MODEL,
        messages,
        temperature: 0.4,
        max_tokens: 500,
      }),
    });
  } catch {
    throw new AppError(
      "Could not reach the AI service. Please try again.",
      httpStatus.badGateway,
    );
  }

  const data = (await response
    .json()
    .catch(() => null)) as OpenRouterResponse | null;

  if (!response.ok || !data) {
    throw new AppError(
      data?.error?.message ?? "The AI service returned an error.",
      httpStatus.badGateway,
    );
  }

  const reply = data.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    throw new AppError(
      "The AI service returned an empty response.",
      httpStatus.badGateway,
    );
  }

  return { reply, model: env.OPENROUTER_MODEL, configured: true };
}
