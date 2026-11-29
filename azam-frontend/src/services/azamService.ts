import { httpAzamService, isBackendConfigured } from "./httpService";
import { mockAzamService } from "./mockService";
import type { AgentMessage } from "./contracts";

const aiBaseUrl = import.meta.env.VITE_AZAM_AI_API_BASE_URL?.replace(/\/$/, "");
export const isAiConfigured = Boolean(aiBaseUrl);

/** Study state stays in the browser. Only explicit chat messages go to the hosted AI endpoint. */
export const azamService = {
  ...mockAzamService,
  ...(isBackendConfigured ? httpAzamService : {}),
  async sendPlanningMessage(messages: AgentMessage[], context: Record<string, unknown> = {}, conversationId: string = crypto.randomUUID()) {
    if (!aiBaseUrl) return mockAzamService.sendPlanningMessage(messages, context, conversationId);
    let response: Response;
    try {
      response = await fetch(`${aiBaseUrl}/v1/ai/chat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages, context }),
      });
    } catch {
      throw new Error("تعذر الاتصال بخدمة عزم. تحقق من اتصال الإنترنت وحاول مجددًا.");
    }
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body?.error?.message || `Azm AI request failed (${response.status}).`);
    return { conversationId, message: body.message as AgentMessage };
  },
};
