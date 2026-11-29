import type { AgentMessage, AzamService, SessionDraft, SessionResult, SessionSnapshot } from "./contracts";

/** Demo-only adapter: deterministic UI responses, with no backend or model calls. */
export const mockAzamService: AzamService = {
  async createGroup(_config: SessionDraft) {},
  async clearData() {},
  async createSession(config: SessionDraft) {
    return {
      id: `demo-${Date.now()}`, config, status: "working", startedAt: new Date().toISOString(),
      secondsLeft: config.workMinutes * 60, focusedSeconds: 0, completedTasks: 0, totalTasks: 3, interventions: 0,
    };
  },
  async syncSession(_snapshot: SessionSnapshot) {},
  async requestBreak(_id: string, _reason: string) {
    return { granted: true, minutes: 5, message: "أنجزت تقدمًا جيدًا. خذ استراحة قصيرة وارجع لنكمل." };
  },
  async evaluateNavigation(_id: string, url: string, reason: string) {
    const allowed = /wikipedia|coursera|khanacademy|youtube\.com\/watch/i.test(`${url} ${reason}`);
    return {
      decision: allowed ? "allow" : "challenge",
      classification: allowed ? "supportive" : "uncertain",
      message: allowed ? "يبدو هذا المورد مرتبطًا بمهمتك. تابع." : "هل هذا المورد يساعدك على إنجاز هدفك الآن؟",
      confidence: allowed ? 0.91 : 0.58,
    };
  },
  async completeSession(id: string, _accomplishments: string): Promise<SessionResult> {
    return { sessionId: id, verdict: "partial", message: "خطوة جيدة. راجع ما أنجزته وحدد خطوتك التالية.", focusedMinutes: 24, completedTasks: 2, totalTasks: 3 };
  },
  async sendAgentMessage(_id: string, messages: AgentMessage[]) {
    const user = messages.at(-1)?.text ?? "";
    return { id: crypto.randomUUID(), role: "agent", text: `فهمت عليك. خلينا نربط «${user}» بخطوتك الدراسية التالية.`, createdAt: new Date().toISOString() };
  },
  async sendPlanningMessage(messages: AgentMessage[], _context?: Record<string, unknown>, conversationId = crypto.randomUUID()) {
    const user = messages.at(-1)?.text ?? "";
    return { conversationId, message: { id: crypto.randomUUID(), role: "agent" as const, text: `وصلتني رسالتك عن «${user}». هذه معاينة للواجهة؛ لا يوجد مزود ذكاء اصطناعي متصل بعد.`, createdAt: new Date().toISOString() } };
  },
};
