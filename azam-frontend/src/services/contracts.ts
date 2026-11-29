/** Frontend-facing contracts. Replace MockAzmService with an HTTP adapter. */
export type Lang = "ar" | "en";
export type Technique = "pomodoro" | "5217" | "custom";
export type Personality = "strict" | "friend" | "philosopher";
export type SessionStatus = "working" | "break" | "paused" | "completed";

export interface SessionDraft {
  name: string;
  goal: string;
  task: string;
  expectedOutcome: string;
  technique: Technique;
  workMinutes: number;
  breakMinutes: number;
  personality: Personality;
  resources: string[];
}

export interface SessionSnapshot {
  id: string;
  config: SessionDraft;
  status: SessionStatus;
  startedAt: string;
  secondsLeft: number;
  focusedSeconds: number;
  completedTasks: number;
  totalTasks: number;
  interventions: number;
}

export interface AgentMessage {
  id: string;
  role: "user" | "agent";
  text: string;
  createdAt: string;
  plan?: StudyPlan;
}

export interface StudyPlan {
  goal: string;
  summary: string;
  tasks: { title: string; durationMinutes: number; outcome: string }[];
  sessions: { taskIndexes: number[]; focusMinutes: number; breakMinutes: number }[];
}

export interface AgentDecision {
  decision: "allow" | "challenge";
  classification: "supportive" | "uncertain" | "distracting";
  message: string;
  confidence?: number;
}

export interface SessionResult {
  sessionId: string;
  verdict: "achieved" | "partial" | "not_achieved";
  message: string;
  focusedMinutes: number;
  completedTasks: number;
  totalTasks: number;
}

export interface AzamService {
  createSession(input: SessionDraft): Promise<SessionSnapshot>;
  createGroup(input: SessionDraft): Promise<void>;
  clearData(): Promise<void>;
  syncSession(input: SessionSnapshot): Promise<void>;
  requestBreak(sessionId: string, reason: string): Promise<{ granted: boolean; minutes: number; message: string }>;
  evaluateNavigation(sessionId: string, url: string, reason: string): Promise<AgentDecision>;
  completeSession(sessionId: string, accomplishments: string): Promise<SessionResult>;
  sendAgentMessage(sessionId: string, messages: AgentMessage[]): Promise<AgentMessage>;
  sendPlanningMessage(messages: AgentMessage[], context?: Record<string, unknown>, conversationId?: string): Promise<{ conversationId: string; message: AgentMessage }>;
}
