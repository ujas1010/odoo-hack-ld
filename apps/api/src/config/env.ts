import { config } from "dotenv";
import { z } from "zod";

config();

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default("7d"),
  DATABASE_URL: z.string().url().optional(),
  GEMINI_API_KEY: z.string().optional(),

  // ─── OpenRouter (Trip Copilot assistant) ───────────────────────────────────
  OPENROUTER_API_KEY: z.string().optional(),
  OPENROUTER_MODEL: z.string().default("openai/gpt-4o-mini"),
  OPENROUTER_BASE_URL: z.string().default("https://openrouter.ai/api/v1"),
  // Sent as HTTP-Referer / X-Title headers (recommended by OpenRouter).
  OPENROUTER_APP_URL: z.string().default("http://localhost:5173"),
  OPENROUTER_APP_NAME: z.string().default("GlobeTrotter"),
});

export const env = envSchema.parse(process.env);
