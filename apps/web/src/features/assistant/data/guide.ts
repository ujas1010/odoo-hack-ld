/**
 * Trip Copilot knowledge base — a curated, rule-based guide that helps users
 * navigate GlobeTrotter. Each entry is matched against the user's question by
 * keyword overlap; the best match is answered and can deep-link to a screen.
 *
 * No external AI key required — deterministic and instant. When a Gemini key is
 * added later, this same catalog can seed the system prompt.
 */

export interface GuideEntry {
  id: string;
  /** Lowercase keywords/synonyms used for matching. */
  keywords: string[];
  /** The canonical question, shown as a suggestion chip. */
  question: string;
  /** Markdown-free plain answer with numbered steps. */
  answer: string;
  /** Optional in-app destination (absolute path) offered as a jump button. */
  route?: string;
  routeLabel?: string;
}

export const guideEntries: GuideEntry[] = [
  {
    id: "create-trip",
    keywords: [
      "create",
      "new",
      "trip",
      "start",
      "plan",
      "add trip",
      "journey",
      "make",
    ],
    question: "How do I create a new trip?",
    answer:
      "1. Go to My Trips and click “Plan New Journey” (or use “Plan Trip” in the top bar).\n2. Give your trip a name, pick start & end dates, and choose a cover image.\n3. Save — your trip opens in the Itinerary Builder where you can add cities.",
    route: "/app/trips",
    routeLabel: "Go to My Trips",
  },
  {
    id: "add-stops",
    keywords: [
      "stop",
      "stops",
      "city",
      "cities",
      "add city",
      "add stop",
      "multi-city",
      "route",
      "reorder",
    ],
    question: "How do I add cities (stops) to a trip?",
    answer:
      "1. Open a trip and select the Builder tab.\n2. In “Multi-City Stops”, click “Add Stop” and search the city catalog.\n3. Set arrival & departure dates for each stop. Drag or use the arrows to reorder your route.",
  },
  {
    id: "add-activities",
    keywords: [
      "activity",
      "activities",
      "things to do",
      "schedule",
      "plan activity",
      "experience",
      "attraction",
    ],
    question: "How do I schedule activities?",
    answer:
      "1. Inside a stop, click “Add Activity”.\n2. Browse the curated catalog by category, set the day and time, and adjust the cost if needed.\n3. Activities roll up automatically into your day schedule and live budget.",
  },
  {
    id: "budget",
    keywords: [
      "budget",
      "cost",
      "price",
      "money",
      "expense",
      "spend",
      "spending",
      "rupee",
      "₹",
      "total",
    ],
    question: "How does the budget work?",
    answer:
      "Your budget updates live as you plan. It combines planned-activity costs with any manual expenses you log, broken down by category (transport, stay, meals, activities). All amounts are in Indian Rupees (₹). Open the Budget tab of a trip to add expenses and set a target.",
  },
  {
    id: "share",
    keywords: [
      "share",
      "public",
      "link",
      "publish",
      "send",
      "friends",
      "copy trip",
      "duplicate",
    ],
    question: "How do I share a trip?",
    answer:
      "1. Open a trip and click “Share Trip”.\n2. Generate a public link — anyone with it can view a read-only version.\n3. Viewers can “Copy Trip” to clone it into their own account. Revoke the link anytime to make it private again.",
  },
  {
    id: "views",
    keywords: [
      "timeline",
      "calendar",
      "view",
      "day by day",
      "schedule view",
      "visual",
    ],
    question: "What are the Timeline and Calendar views?",
    answer:
      "Every trip has three visual modes: the Builder (edit stops & activities), the Timeline (a chronological transit view of your whole journey), and the Calendar (a month/day grid). Switch between them using the tabs at the top of a trip.",
  },
  {
    id: "explore",
    keywords: [
      "explore",
      "discover",
      "popular",
      "bookmark",
      "save",
      "saved",
      "save destination",
      "destination",
      "destinations",
      "favorite",
      "wishlist",
    ],
    question: "How do I discover and save destinations?",
    answer:
      "Open Explore Destinations to browse the global catalog with cost tiers and ratings. Tap the bookmark icon to save a city — your saved destinations appear in Settings and can kick off a new trip in one click.",
    route: "/app/explore",
    routeLabel: "Explore destinations",
  },
  {
    id: "profile",
    keywords: [
      "profile",
      "settings",
      "account",
      "password",
      "language",
      "avatar",
      "delete account",
      "preferences",
    ],
    question: "Where do I manage my profile & settings?",
    answer:
      "Go to Settings & Profile to update your name, avatar, preferred language, and password. You’ll also find your saved destinations there, plus the option to permanently delete your account.",
    route: "/app/settings",
    routeLabel: "Open settings",
  },
  {
    id: "ai-suggestions",
    keywords: [
      "ai",
      "suggest",
      "suggestion",
      "recommend",
      "ideas",
      "smart",
      "auto",
      "generate",
    ],
    question: "Can the app suggest activities for me?",
    answer:
      "Yes — open a trip and use “AI Ideas”. Tell it your interests and pace, and it generates smart activity suggestions tailored to your destinations that you can add with one tap.",
  },
];

/** Suggestions shown when the panel first opens. */
export const starterQuestions = [
  "How do I create a new trip?",
  "How do I add cities (stops) to a trip?",
  "How does the budget work?",
  "How do I share a trip?",
];

const FALLBACK: GuideEntry = {
  id: "fallback",
  keywords: [],
  question: "",
  answer:
    "I’m your Trip Copilot — I can guide you through planning trips, adding cities & activities, budgeting in ₹, and sharing. Try one of the suggestions below, or ask about creating a trip, budgets, or sharing.",
};

/**
 * Rank guide entries by keyword overlap with the query and return the best
 * match, or a friendly fallback when nothing scores.
 */
export function matchGuide(query: string): GuideEntry {
  const q = query.toLowerCase();
  const tokens = q.split(/[^a-z0-9₹]+/).filter(Boolean);
  if (tokens.length === 0) return FALLBACK;

  let best: GuideEntry | null = null;
  let bestScore = 0;

  for (const entry of guideEntries) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (q.includes(kw)) score += kw.includes(" ") ? 3 : 2;
      else if (tokens.some((t) => t === kw || kw.startsWith(t))) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  return bestScore >= 2 && best ? best : FALLBACK;
}
