import type { AgentMessage, AgentDecision, AzamService, SessionDraft, SessionResult, SessionSnapshot } from "./contracts";

const baseUrl = import.meta.env.VITE_AZAM_API_BASE_URL?.replace(/\/$/, "");
export const isBackendConfigured = Boolean(baseUrl);

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!baseUrl) throw new Error("Backend API URL is not configured.");
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: { "content-type": "application/json", ...init.headers },
    });
  } catch {
    throw new Error("تعذر الاتصال بخادم عزم. تحقق من تشغيل الخدمة وإعداد الاتصال.");
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.error?.message || `Azm API request failed (${response.status}).`);
  return body as T;
}

export const httpAzamService: AzamService = {
  createSession(config: SessionDraft) {
    return request<SessionSnapshot>("/v1/sessions", { method: "POST", body: JSON.stringify({ config }) });
  },
  async createGroup(config: SessionDraft) {
    await request("/v1/groups", { method: "POST", body: JSON.stringify({ config, name: config.name || config.goal }) });
  },
  async clearData() { await request("/v1/data", { method: "DELETE" }); },
  async syncSession(session: SessionSnapshot) {
    await request<SessionSnapshot>(`/v1/sessions/${encodeURIComponent(session.id)}`, { method: "PUT", body: JSON.stringify({ session }) });
  },
  requestBreak(sessionId: string, reason: string) {
    return request<{ granted: boolean; minutes: number; message: string }>(`/v1/sessions/${encodeURIComponent(sessionId)}/break`, { method: "POST", body: JSON.stringify({ reason }) });
  },
  evaluateNavigation(sessionId: string, url: string, reason: string) {
    return request<AgentDecision>(`/v1/sessions/${encodeURIComponent(sessionId)}/navigation`, { method: "POST", body: JSON.stringify({ url, reason }) });
  },
  completeSession(sessionId: string, accomplishments: string) {
    return request<SessionResult>(`/v1/sessions/${encodeURIComponent(sessionId)}/complete`, { method: "POST", body: JSON.stringify({ accomplishments }) });
  },
  async sendAgentMessage(sessionId: string, messages: AgentMessage[]) {
    const response = await request<{ message: AgentMessage }>("/v1/ai/chat", { method: "POST", body: JSON.stringify({ conversationId: sessionId, messages }) });
    return response.message;
  },
  sendPlanningMessage(messages: AgentMessage[], context = {}, conversationId?: string) {
    return request<{ conversationId: string; message: AgentMessage }>("/v1/ai/chat", { method: "POST", body: JSON.stringify({ messages, context, conversationId }) });
  },
};
