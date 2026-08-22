import {
  apiRoutes,
  type AssistantChatRequest,
  type AssistantChatResponse,
} from "@template/shared";
import { apiClient } from "@/services/http/api-client";

export async function sendAssistantMessage(
  payload: AssistantChatRequest,
): Promise<AssistantChatResponse> {
  const { data } = await apiClient.post(apiRoutes.ai.assistant.path, payload);
  return data.data;
}
