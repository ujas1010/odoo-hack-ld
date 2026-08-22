import { z } from "zod";

/** A single turn in the assistant conversation. */
export const assistantMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(4000),
});

/** Lightweight client context so the LLM knows where the user currently is. */
export const assistantContextSchema = z
  .object({
    route: z.string().max(200).optional(),
    tripId: z.string().max(100).optional(),
  })
  .optional();

export const assistantChatRequestSchema = z.object({
  message: z.string().min(1, "Message is required.").max(2000),
  history: z.array(assistantMessageSchema).max(12).optional().default([]),
  context: assistantContextSchema,
});

export const assistantChatResponseSchema = z.object({
  reply: z.string(),
  model: z.string(),
  /** True when the backend has no OpenRouter key configured. */
  configured: z.boolean(),
});

export type AssistantMessage = z.infer<typeof assistantMessageSchema>;
export type AssistantChatRequest = z.infer<typeof assistantChatRequestSchema>;
export type AssistantChatResponse = z.infer<typeof assistantChatResponseSchema>;
