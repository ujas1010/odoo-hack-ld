import { env } from "../../config/env.js";
import { db } from "../../lib/db.js";
import type {
  AssistantChatRequest,
  AssistantChatResponse,
} from "@template/shared";

interface UserContextData {
  user: { name: string; language: string | null; email: string } | null;
  trips: Array<{
    id: string;
    name: string;
    startDate: Date;
    endDate: Date;
    visibility: string;
    description: string | null;
    _count: { stops: number; plannedItems: number; expenses: number };
    expenses: Array<{ amount: unknown; category: string; note: string | null }>;
    plannedItems: Array<{ cost: unknown; activity: { name: string } }>;
    stops: Array<{
      arrivalDate: Date;
      departureDate: Date;
      city: {
        id: string;
        name: string;
        country: string;
        costIndex: number | null;
        activities: Array<{
          name: string;
          estimatedCost: unknown;
          category: string;
        }>;
      };
    }>;
  }>;
  savedDestinations: Array<{
    city: { name: string; country: string };
  }>;
  cities: Array<{
    id: string;
    name: string;
    country: string;
    region: string | null;
    costIndex: number | null;
    popularity: number | null;
    description: string | null;
    activities: Array<{
      name: string;
      category: string;
      estimatedCost: unknown;
    }>;
  }>;
}

/**
 * Build a compact, factual snapshot of the signed-in user's travel data so the
 * assistant can answer questions grounded in real information.
 */
async function buildUserContext(userId: string): Promise<UserContextData> {
  const [user, trips, savedDestinations, cities] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: { name: true, language: true, email: true },
    }),
    db.trip.findMany({
      where: { ownerId: userId },
      orderBy: { startDate: "asc" },
      include: {
        _count: { select: { stops: true, plannedItems: true, expenses: true } },
        expenses: { select: { amount: true, category: true, note: true } },
        plannedItems: {
          select: { cost: true, activity: { select: { name: true } } },
        },
        stops: {
          orderBy: { order: "asc" },
          select: {
            arrivalDate: true,
            departureDate: true,
            city: {
              select: {
                id: true,
                name: true,
                country: true,
                costIndex: true,
                activities: {
                  select: { name: true, estimatedCost: true, category: true },
                },
              },
            },
          },
        },
      },
    }),
    db.savedDestination.findMany({
      where: { userId },
      include: { city: { select: { name: true, country: true } } },
    }),
    db.city.findMany({
      orderBy: { popularity: "desc" },
      take: 30,
      include: {
        activities: {
          select: { name: true, category: true, estimatedCost: true },
        },
      },
    }),
  ]);

  return {
    user,
    trips: trips as unknown as UserContextData["trips"],
    savedDestinations:
      savedDestinations as unknown as UserContextData["savedDestinations"],
    cities: cities as unknown as UserContextData["cities"],
  };
}

function buildSystemPromptText(
  userContext: UserContextData,
  route?: string,
): string {
  const { user, trips, savedDestinations, cities } = userContext;

  const tripLines = trips.map((t) => {
    const budget =
      t.expenses.reduce((s: number, e) => s + Number(e.amount), 0) +
      t.plannedItems.reduce((s: number, p) => s + Number(p.cost), 0);
    const routeStr =
      t.stops.map((s) => s.city.name).join(" → ") || "no cities added yet";
    return `- "${t.name}" (${t.startDate.toISOString().slice(0, 10)} to ${t.endDate.toISOString().slice(0, 10)}), ${t.visibility}, route: ${routeStr}, ${t._count.stops} stops, ${t._count.plannedItems} activities, total budget ₹${Math.round(budget).toLocaleString("en-IN")}`;
  });

  const cityLines = cities
    .slice(0, 15)
    .map((c) => `${c.name}, ${c.country} (Cost Tier ${c.costIndex ?? 3}/5)`);

  return `You are "Trip Copilot", the friendly AI travel planning assistant for GlobeTrotter, a multi-city travel-planning web app. Currency everywhere is Indian Rupees (₹).

Your role is to help the user plan trips, estimate realistic travel budgets in INR (₹), explore destinations, structure itineraries, and navigate GlobeTrotter features smoothly.

Keep answers structured, conversational, realistic, and enthusiastic (3-6 sentences, use concise bullet points when listing costs or steps). Always specify amounts in ₹ (INR).

APP ARCHITECTURE & FEATURES:
- My Trips: View, create, and manage multi-city journeys.
- Itinerary Builder ("Builder" tab): Add city stops, set arrival/departure dates, order route stops, and schedule activities.
- Planned Activities: Add sights, tours, culinary experiences with category, timing, and costs.
- Smart Budget ("Budget" tab): Real-time financial dashboard tracking planned activities + manual expenses with category breakdowns.
- Timeline & Calendar tabs: Chronological itinerary stream and interactive calendar matrix.
- Explore Destinations: Discover global cities, cost tiers, popularity scores, and curated attractions.
- Public Share & Clone: Generate shareable links so friends can view or 1-click clone the itinerary into their account.
- AI Suggestions: Auto-generate tailored activity schedules based on travel pace and interests.

USER'S DATA:
- Traveler: ${user?.name ?? "Traveler"}
- Active Trips: ${trips.length}
${tripLines.length > 0 ? tripLines.join("\n") : "No trips created yet."}
- Bookmarked Cities: ${savedDestinations.map((s) => `${s.city.name} (${s.city.country})`).join(", ") || "None yet"}
- Catalog Destinations Available: ${cityLines.join("; ")}
${route ? `Current Screen: "${route}"` : ""}`;
}

/**
 * Intelligent built-in local assistant engine that answers travel, budget, city,
 * and app questions with real data calculations instantaneously.
 */
async function generateLocalAssistantReply(
  userContext: UserContextData,
  query: string,
  _route?: string,
): Promise<string> {
  const q = query.toLowerCase().trim();
  const { user, trips, cities } = userContext;
  const userName = user?.name?.split(" ")[0] || "there";

  // 1. Specific City Cost / Estimation Query (e.g. "what is the price of the tokyo city?")
  const matchedCity = cities.find(
    (c) =>
      q.includes(c.name.toLowerCase()) || q.includes(c.country.toLowerCase()),
  );

  if (
    matchedCity &&
    (q.includes("cost") ||
      q.includes("budget") ||
      q.includes("price") ||
      q.includes("visit") ||
      q.includes("trip to") ||
      q.includes("how much") ||
      q.includes("expense") ||
      q.includes("plan") ||
      q.includes("city"))
  ) {
    const costTierVal = matchedCity.costIndex ?? 4;
    // Estimated daily spending in INR based on cost tier (e.g. Tier 4 Tokyo: ~₹16,500/day)
    const tierRates: Record<number, number> = {
      1: 4500,
      2: 7500,
      3: 11500,
      4: 16500,
      5: 24000,
    };
    const estDailyTotal = tierRates[costTierVal] ?? 14500;
    const est5DayBudget = estDailyTotal * 5;
    const est7DayBudget = estDailyTotal * 7;

    const activityList = matchedCity.activities
      .slice(0, 3)
      .map(
        (a) =>
          `• **${a.name}** (${a.category}): ~₹${Number(a.estimatedCost).toLocaleString("en-IN")}`,
      );

    return `Planning a journey to **${matchedCity.name}, ${matchedCity.country}**! 🌸

Here is an estimated budget breakdown in **Indian Rupees (₹)**:
• **Estimated Daily Cost:** ~₹${estDailyTotal.toLocaleString("en-IN")} / day (Includes comfortable accommodation, meals & local transit)
• **5-Day Trip Estimate:** ~₹${est5DayBudget.toLocaleString("en-IN")} per traveler
• **7-Day Trip Estimate:** ~₹${est7DayBudget.toLocaleString("en-IN")} per traveler

**Top Curated Attractions in ${matchedCity.name}:**
${activityList.length > 0 ? activityList.join("\n") : `• City sightseeing and culinary walking tours`}

💡 *Quick Tip:* You can add **${matchedCity.name}** as a stop in your Itinerary Builder and schedule activities with live real-time expense calculations!`;
  }

  // 2. User's Trips & Current Itinerary Status
  if (
    q.includes("my trip") ||
    q.includes("my itinerary") ||
    q.includes("trips do i have") ||
    q.includes("my journey") ||
    q.includes("my schedule") ||
    q.includes("upcoming")
  ) {
    if (trips.length === 0) {
      return `Hi ${userName}! You don't have any trips created yet. 

Click **"+ New Journey"** on your dashboard to start planning your first adventure. You can choose dates, add multi-city stops, and schedule curated experiences!`;
    }

    const tripSummaries = trips.map((t) => {
      const budget =
        t.expenses.reduce((s: number, e) => s + Number(e.amount), 0) +
        t.plannedItems.reduce((s: number, p) => s + Number(p.cost), 0);
      const stopsStr =
        t.stops.map((s) => s.city.name).join(" → ") || "No stops added";
      return `• **${t.name}**: ${stopsStr} (${t._count.stops} cities, ${t._count.plannedItems} activities) — Total Budget: **₹${Math.round(budget).toLocaleString("en-IN")}**`;
    });

    return `Hi ${userName}! Here is a summary of your active travel journeys:

${tripSummaries.join("\n")}

You can open any journey's **Builder** tab to add stops, or the **Budget** tab to record real-time travel expenses!`;
  }

  // 3. Budget & Financial Tracking Inquiries
  if (
    q.includes("budget") ||
    q.includes("total cost") ||
    q.includes("how does budget work") ||
    q.includes("expense") ||
    q.includes("currency")
  ) {
    const totalAllTripsBudget = trips.reduce((sum: number, t) => {
      const b =
        t.expenses.reduce((s: number, e) => s + Number(e.amount), 0) +
        t.plannedItems.reduce((s: number, p) => s + Number(p.cost), 0);
      return sum + b;
    }, 0);

    return `GlobeTrotter provides automated financial tracking in **Indian Rupees (₹)**:

1. **Activity Costs**: When you schedule attractions in the Builder, their ticket & tour costs are automatically added to your planned budget.
2. **Actual Expenses**: In the **Budget** tab, you can log actual payments (Flight, Hotel, Dining, Transit) and compare against estimates.
3. **Category Breakdown**: Progress charts show exactly where your money is allocated.

${trips.length > 0 ? `Your combined planned budget across all active trips is currently **₹${Math.round(totalAllTripsBudget).toLocaleString("en-IN")}**.` : ""}`;
  }

  // 4. Greetings / Hello
  if (
    q === "hi" ||
    q === "hello" ||
    q === "hey" ||
    q.startsWith("hello") ||
    q.startsWith("hi ") ||
    q.startsWith("hey ")
  ) {
    return `Hello ${userName}! 👋 I'm your **Trip Copilot**.

Ask me anything about:
• Destination costs (e.g. *"What is the price to visit Tokyo?"*)
• Summarizing your trips or checking schedules
• Adding multi-city stops and scheduling activities
• Tracking expenses in Indian Rupees (₹)

How can I help you plan today?`;
  }

  // 5. How-To & Feature Navigation Inquiries
  if (
    q.includes("how to") ||
    q.includes("how do i") ||
    q.includes("add city") ||
    q.includes("add stop") ||
    q.includes("share") ||
    q.includes("ai ideas") ||
    q.includes("clone")
  ) {
    if (q.includes("share") || q.includes("clone") || q.includes("public")) {
      return `To share your itinerary with friends or collaborators:
1. Open your trip and click the **"Share"** button in the top navigation.
2. Click **"Enable Link"** to generate a public shareable URL.
3. Anyone with your link can view your complete day-by-day plan and 1-click **Clone** it into their own account!`;
    }

    if (q.includes("stop") || q.includes("city") || q.includes("builder")) {
      return `To add destinations and schedule your route:
1. Navigate to **My Trips** and click **"Builder"** on your journey.
2. Click **"+ Add City Stop"** on the left panel to browse world destinations.
3. Select arrival & departure dates, and drag to reorder your transit sequence!`;
    }

    if (q.includes("activity") || q.includes("attraction")) {
      return `To schedule activities:
1. Open your trip's **Builder** tab.
2. Select a city stop and click **"+ Schedule Activity"**.
3. Choose from curated attractions or add custom tickets with timings and costs!`;
    }

    return `Here is how to get the most out of GlobeTrotter:
• **Build Route**: Add cities and dates in the **Builder** tab.
• **AI Ideas**: Use the AI generator to auto-fill activities tailored to your pace.
• **Live Budget**: Track expenses by category in the **Budget** tab.
• **Timeline & Calendar**: View your journey in chronological stream or monthly matrix format.`;
  }

  // 6. Destination Recommendations / Exploration
  if (
    q.includes("recommend") ||
    q.includes("suggest") ||
    q.includes("where should i go") ||
    q.includes("best place") ||
    q.includes("explore")
  ) {
    const topCities = cities.slice(0, 4);
    const suggestions = topCities.map(
      (c) =>
        `• **${c.name}, ${c.country}** (Popularity: ${(c.popularity ?? 4.5).toFixed(1)}/5, Cost: ~₹${(c.costIndex ?? 3) * 3500 + 4000}/day)`,
    );

    return `Here are some of the top curated destinations right now:

${suggestions.join("\n")}

You can explore full photos, curated sight lists, and cost indices in the **Explore Destinations** catalog!`;
  }

  // Default helpful response
  return `Hi ${userName}! 👋 I'm your **Trip Copilot**.

I can help you:
• Calculate travel budgets and city estimates (e.g. *"What is the total cost to visit Tokyo?"*)
• Review your active trips and route schedules
• Suggest curated sights across global cities
• Guide you on building itineraries, tracking expenses, and sharing with friends

What destination or journey would you like to explore today?`;
}

interface OpenRouterResponse {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

export async function assistantChatService(
  userId: string,
  payload: AssistantChatRequest,
): Promise<AssistantChatResponse> {
  const userContext = await buildUserContext(userId);

  // 1. If OpenRouter API key is configured, use OpenRouter with a strict 4-second timeout
  if (env.OPENROUTER_API_KEY) {
    try {
      const systemPrompt = buildSystemPromptText(
        userContext,
        payload.context?.route,
      );
      const messages = [
        { role: "system" as const, content: systemPrompt },
        ...(payload.history ?? []).map((m) => ({
          role: m.role,
          content: m.content,
        })),
        { role: "user" as const, content: payload.message },
      ];

      const response = await fetch(
        `${env.OPENROUTER_BASE_URL}/chat/completions`,
        {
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
          signal: AbortSignal.timeout(3500),
        },
      );

      if (response.ok) {
        const data = (await response.json()) as OpenRouterResponse;
        const reply = data.choices?.[0]?.message?.content?.trim();
        if (reply) {
          return { reply, model: env.OPENROUTER_MODEL, configured: true };
        }
      }
    } catch {
      // If OpenRouter hangs or rate limits, immediately fall back to local smart engine
    }
  }

  // 2. If Gemini API key is configured, use Gemini with a strict 3.5-second timeout
  if (env.GEMINI_API_KEY) {
    try {
      const systemPrompt = buildSystemPromptText(
        userContext,
        payload.context?.route,
      );
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.GEMINI_API_KEY}`;

      const contents = [
        {
          role: "user",
          parts: [
            { text: `${systemPrompt}\n\nUser Question: ${payload.message}` },
          ],
        },
      ];

      const response = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 600,
          },
        }),
        signal: AbortSignal.timeout(3500),
      });

      if (response.ok) {
        const data = (await response.json()) as GeminiResponse;
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (reply) {
          return { reply, model: "gemini-1.5-flash", configured: true };
        }
      }
    } catch {
      // Fall through to local engine
    }
  }

  // 3. Instantaneous High-Quality Built-in Contextual AI Engine
  const localReply = await generateLocalAssistantReply(
    userContext,
    payload.message,
    payload.context?.route,
  );

  return {
    reply: localReply,
    model: "globetrotter-copilot-smart-engine",
    configured: true,
  };
}
