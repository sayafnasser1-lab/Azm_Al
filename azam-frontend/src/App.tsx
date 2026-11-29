import { useEffect, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import type { AgentMessage, Lang, SessionDraft, SessionSnapshot, StudyPlan } from "./services/contracts";
import { azamService } from "./services/azamService";
import { isAiConfigured } from "./services/azamService";
import { isBackendConfigured } from "./services/httpService";

type Screen = "home" | "setup" | "session" | "summary" | "analytics" | "settings" | "chat";
const initialDraft: SessionDraft = { name: "", goal: "", task: "", expectedOutcome: "", technique: "pomodoro", workMinutes: 25, breakMinutes: 5, personality: "friend", resources: [] };
const copy = {
  ar: {
    home: "الرئيسية", analytics: "الإحصاءات", settings: "الإعدادات", english: "English", greeting: "أهلًا بك في عزم", sub: "رفيقك الذكي للدراسة والتركيز", newSession: "بدء جلسة جديدة", quick: "ابدأ بالطريقة التي تناسبك", needOrder: "احتاج ترتيب مهامي", ready: "مهامي جاهزة", active: "جلسة جارية", resume: "العودة للجلسة", week: "هذا الأسبوع", support: "أنشطة داعمة", distraction: "أنشطة مشتتة", uncertain: "غير مؤكدة", interventions: "التدخلات", groups: "مجموعات الجلسات", noGroups: "لا توجد مجموعات محفوظة بعد. أنشئ جلسة واحفظها كمجموعة للعودة إليها لاحقًا.", setup: "إعداد جلسة جديدة", back: "رجوع", sessionName: "اسم الجلسة (اختياري)", goal: "الهدف", goalPh: "مثال: اختبار الأحياء يوم الخميس", task: "المهمة الحالية", taskPh: "ما أول خطوة ستنجزها؟", outcome: "النتيجة المتوقعة", outcomePh: "كيف ستعرف أنك أنجزت؟", timing: "طريقة التوقيت", pomodoro: "بومودورو", custom: "وقت مخصص", work: "وقت التركيز (دقيقة)", rest: "وقت الاستراحة (دقيقة)", personality: "شخصية عزم", strict: "حازم", friend: "صديق", philosopher: "فيلسوف", resources: "المصادر المعتمدة", resourcePh: "أضف رابطًا مثل coursera.org", add: "إضافة", start: "انطلاق — ابدأ الجلسة", save: "حفظ كمجموعة", goalErr: "اكتب هدف هذه الجلسة.", taskErr: "حدد المهمة التي ستعمل عليها.", outcomeErr: "اكتب نتيجة واضحة تتوقع إنجازها.", resourceErr: "أضف مصدرًا واحدًا على الأقل لتبدأ الجلسة.", session: "الجلسة", focus: "الهدف", currentTask: "المهمة الحالية", tasks: "مهام الجلسة", sourceRequest: "طلب إضافة مصدر", breakRequest: "طلب استراحة", endSession: "إنهاء الجلسة", takeBreak: "طلب استراحة", breakMode: "استراحة مؤقتة", completed: "جلسة مكتملة", summary: "ملخص الجلسة", accomplished: "ماذا أنجزت؟", accomplishedPh: "اكتب ما أنجزته خلال الجلسة", finish: "عرض الملخص", newAgain: "بدء جلسة جديدة", returnHome: "العودة للرئيسية", achieved: "أنجزت هدفك", partial: "خطوة جيدة، واصل", notAchieved: "لم يكتمل الهدف بعد", hours: "ساعات التركيز", sessions: "الجلسات المكتملة", sources: "المصادر", language: "لغة الواجهة", Arabic: "العربية", profile: "شخصية عزم الافتراضية", protection: "الحماية والتنبيهات", encouragement: "رسائل عزم التحفيزية", privacy: "الخصوصية والبيانات", clear: "مسح كل البيانات", close: "إغلاق", confirm: "تأكيد", cancel: "إلغاء", tree: "شجرة الصبر", pending: "بذرة تنتظر", explain: "اكتب سببًا موجزًا لأفهم كيف يرتبط المورد بهدفك.", send: "إرسال التبرير", goBack: "العودة للمهمة", reason: "سبب الاستراحة", reasonPh: "أحتاج استراحة قصيرة لأن...", allow: "السماح بالاستراحة", breakMsg: "استراحتك بدأت. ارجع عندما تنتهي.", saved: "تم حفظ المجموعة محليًا لهذه المعاينة.", misc: "بيانات العرض تجريبية؛ ربط الخدمات الخلفية والذكاء الاصطناعي مطلوب قبل الإطلاق.", statSource: "مصادر معتمدة", thisWeek: "ملخص الإنجاز", returnStudy: "العودة للدراسة الآن", timerLeft: "الوقت المتبقي", empty: "لا توجد بيانات كافية بعد. أكمل جلساتك لتظهر إحصاءاتك هنا.", inputUrl: "الرابط", blocked: "توقف عزم لحظة", breakTitle: "استراحة قصيرة", endTitle: "إنهاء الجلسة", continue: "متابعة التركيز", done: "تم", sourceModal: "طلب إضافة مصدر جديد", sourceReason: "لماذا تحتاج هذا المصدر؟", sourceUrl: "رابط المصدر", submit: "إرسال الطلب", taskOne: "قراءة ملخص الفصل", taskTwo: "حل مسائل تطبيقية", taskThree: "مراجعة الأخطاء", settingsTitle: "الإعدادات", analyticsTitle: "إحصاءاتك", hour: "دقيقة", round: "جولة التركيز", outcomeLabel: "النتيجة", review: "راجع إنجازك", supportStatus: "مقبول", uncertainStatus: "بحاجة لتوضيح", sessionComplete: "أنهيت جلستك. عزم يساعدك على الحفاظ على هذا التقدم.", dialogEnd: "هل تريد إنهاء جلستك؟ يمكنك العودة متى شئت.", yesEnd: "إنهاء وعرض الملخص", resetWarning: "بيانات المعاينة فقط.",
  },
  en: {
    home: "Home", analytics: "Analytics", settings: "Settings", english: "العربية", greeting: "Welcome to Azm", sub: "Your intelligent study companion", newSession: "Start a new session", quick: "Start the way that suits you", needOrder: "Help me organize tasks", ready: "My tasks are ready", active: "Session in progress", resume: "Return to session", week: "This week", support: "Supportive activity", distraction: "Distracting activity", uncertain: "Uncertain", interventions: "Interventions", groups: "Session groups", noGroups: "No saved groups yet. Create a session and save it as a group to reuse later.", setup: "Set up a new session", back: "Back", sessionName: "Session name (optional)", goal: "Goal", goalPh: "e.g. Biology exam on Thursday", task: "Current task", taskPh: "What is the first step?", outcome: "Expected outcome", outcomePh: "How will you know you are done?", timing: "Timing method", pomodoro: "Pomodoro", custom: "Custom time", work: "Focus time (minutes)", rest: "Break time (minutes)", personality: "Azm’s personality", strict: "Firm", friend: "Friend", philosopher: "Thoughtful", resources: "Approved resources", resourcePh: "Add a link, e.g. coursera.org", add: "Add", start: "Launch — start session", save: "Save as group", goalErr: "Add a goal for this session.", taskErr: "Describe the task you will work on.", outcomeErr: "Add a clear expected outcome.", resourceErr: "Add at least one approved resource to begin.", session: "Session", focus: "Goal", currentTask: "Current task", tasks: "Session tasks", sourceRequest: "Request a source", breakRequest: "Request a break", endSession: "End session", takeBreak: "Request a break", breakMode: "Break in progress", completed: "Session complete", summary: "Session summary", accomplished: "What did you accomplish?", accomplishedPh: "Describe your work in this session", finish: "View summary", newAgain: "Start a new session", returnHome: "Return home", achieved: "Goal achieved", partial: "Good progress", notAchieved: "Goal not complete yet", hours: "Focus hours", sessions: "Sessions complete", sources: "Sources", language: "Interface language", Arabic: "Arabic", profile: "Default Azm personality", protection: "Protection & alerts", encouragement: "Encouragement messages", privacy: "Privacy & data", clear: "Clear all data", close: "Close", confirm: "Confirm", cancel: "Cancel", tree: "Sabr tree", pending: "Seedling waiting", explain: "Briefly explain how this resource supports your goal.", send: "Send justification", goBack: "Return to task", reason: "Break reason", reasonPh: "I need a short break because…", allow: "Request break", breakMsg: "Your break has started. Come back when you’re ready.", saved: "Group saved locally for this preview.", misc: "Demo data only; backend and AI services must be connected before launch.", statSource: "Approved resources", thisWeek: "Weekly progress", returnStudy: "Return to study", timerLeft: "Time remaining", empty: "Not enough data yet. Complete sessions to see your analytics.", inputUrl: "Link", blocked: "Azm paused for a moment", breakTitle: "Take a short break", endTitle: "End this session", continue: "Continue focus", done: "Done", sourceModal: "Request a new source", sourceReason: "Why do you need it?", sourceUrl: "Source URL", submit: "Send request", taskOne: "Read chapter notes", taskTwo: "Solve practice questions", taskThree: "Review mistakes", settingsTitle: "Settings", analyticsTitle: "Your analytics", hour: "min", round: "Focus round", outcomeLabel: "Outcome", review: "Review your progress", supportStatus: "Approved", uncertainStatus: "Needs clarification", sessionComplete: "Session complete. Keep building on your progress.", dialogEnd: "End this session? You can return anytime.", yesEnd: "End and view summary", resetWarning: "Preview data only.",
  },
} as const;

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<string, ReactNode> = {
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9M9 21v-7h6v7"/></>,
    chart: <><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 5-7"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.5 2.6-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-3l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.5-2.6L7.5 15a8 8 0 0 1 0-1.9l-1.4-1.2 1.5-2.6 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h3l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.5 2.6-1.4 1.2a8 8 0 0 1 0 1.9Z" transform="translate(-1 -1)"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    play: <><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></>,
    target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    link: <><path d="M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2a5 5 0 0 0 7.1 7.1l1.1-1.1"/></>,
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
    timer: <><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6M12 5V2"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  };
  return <svg {...common}>{paths[name] ?? paths.spark}</svg>;
}

function Logo({ small = false }: { small?: boolean }) {
  return <span className={`logo ${small ? "logo-small" : ""}`} aria-hidden="true"><span className="planet"/><span className="orbit"/><span className="star">✦</span></span>;
}

function formatTime(seconds: number) { const m = Math.floor(seconds / 60), s = seconds % 60; return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`; }

export default function App() {
  const [lang, setLang] = useState<Lang>("ar");
  const [screen, setScreen] = useState<Screen>("home");
  const [draft, setDraft] = useState<SessionDraft>(initialDraft);
  const [fieldErrors, setFieldErrors] = useState<Record<string, boolean>>({});
  const [resourceInput, setResourceInput] = useState("");
  const [groups, setGroups] = useState<SessionDraft[]>([]);
  const [session, setSession] = useState<SessionSnapshot | null>(null);
  const [summary, setSummary] = useState<{ verdict: string; message: string; focusedMinutes: number } | null>(null);
  const [modal, setModal] = useState<"break" | "end" | "source" | null>(null);
  const [reason, setReason] = useState("");
  const [accomplishments, setAccomplishments] = useState("");
  const [showChallenge, setShowChallenge] = useState(false);
  const [challengeText, setChallengeText] = useState("");
  const [agentLines, setAgentLines] = useState<AgentMessage[]>([]);
  const [toast, setToast] = useState("");
  const [chatMode, setChatMode] = useState<"organize" | "companion">("companion");
  const [chatLines, setChatLines] = useState<AgentMessage[]>([]);
  const [chatConversationId, setChatConversationId] = useState<string | undefined>();
  const [chatInput, setChatInput] = useState("");
  const [chatSending, setChatSending] = useState(false);
  const [storageReady, setStorageReady] = useState(false);
  const isSidePanel = window.location.pathname.endsWith("/sidepanel.html");
  const t = copy[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    const storage = window.chrome?.storage?.local;
    const onChanged = window.chrome?.storage?.onChanged;
    if (!storage) { setStorageReady(true); return; }
    let active = true;
    const apply = (value: unknown) => {
      if (!value || typeof value !== "object") return;
      const saved = value as Record<string, unknown>;
      if (saved.lang === "ar" || saved.lang === "en") setLang(saved.lang);
      if (saved.draft && typeof saved.draft === "object") setDraft(saved.draft as SessionDraft);
      if (Array.isArray(saved.groups)) setGroups(saved.groups as SessionDraft[]);
      if (saved.session === null || (saved.session && typeof saved.session === "object")) setSession(saved.session as SessionSnapshot | null);
      if (saved.summary === null || (saved.summary && typeof saved.summary === "object")) setSummary(saved.summary as { verdict: string; message: string; focusedMinutes: number } | null);
      if (saved.chatMode === "organize" || saved.chatMode === "companion") setChatMode(saved.chatMode);
      if (Array.isArray(saved.chatLines)) setChatLines(saved.chatLines as AgentMessage[]);
      if (typeof saved.chatConversationId === "string") setChatConversationId(saved.chatConversationId);
    };
    const listener = (changes: Record<string, { newValue?: unknown }>, area: string) => {
      if (area === "local" && changes["azam-ui-state"]?.newValue) apply(changes["azam-ui-state"].newValue);
    };
    onChanged?.addListener(listener);
    storage.get("azam-ui-state").then((result) => { if (active) apply(result["azam-ui-state"]); }).catch(() => {}).finally(() => { if (active) setStorageReady(true); });
    return () => { active = false; onChanged?.removeListener(listener); };
  }, []);

  const persistableSession = session ? { ...session, secondsLeft: Math.ceil(session.secondsLeft / 5) * 5, focusedSeconds: Math.floor(session.focusedSeconds / 5) * 5 } : null;
  const persistedState = JSON.stringify({ lang, draft, groups, session: persistableSession, summary, chatMode, chatLines, chatConversationId });
  useEffect(() => {
    const storage = window.chrome?.storage?.local;
    if (!storageReady || !storage) return;
    const timeout = window.setTimeout(() => { void storage.set({ "azam-ui-state": JSON.parse(persistedState) }).catch(() => {}); }, 180);
    return () => window.clearTimeout(timeout);
  }, [persistedState, storageReady]);
  const apiSessionSnapshot = session ? JSON.stringify({ ...session, secondsLeft: Math.ceil(session.secondsLeft / 10) * 10, focusedSeconds: Math.floor(session.focusedSeconds / 10) * 10 }) : "";
  useEffect(() => {
    if (!isBackendConfigured || !apiSessionSnapshot) return;
    const snapshot = JSON.parse(apiSessionSnapshot) as SessionSnapshot;
    if (snapshot.status === "completed") return;
    const timeout = window.setTimeout(() => { void azamService.syncSession(snapshot).catch(() => {}); }, 250);
    return () => window.clearTimeout(timeout);
  }, [apiSessionSnapshot]);

  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = dir; }, [lang, dir]);
  useEffect(() => {
    if (!session || session.status === "paused" || session.status === "completed") return;
    const timer = window.setInterval(() => setSession((s) => {
      if (!s) return s;
      if (s.secondsLeft <= 1) {
        const nextStatus = s.status === "break" ? "working" : "break";
        const nextDuration = nextStatus === "break" ? s.config.breakMinutes : s.config.workMinutes;
        return { ...s, status: nextStatus, secondsLeft: nextDuration * 60 };
      }
      return { ...s, secondsLeft: s.secondsLeft - 1, focusedSeconds: s.status === "working" ? s.focusedSeconds + 1 : s.focusedSeconds };
    }), 1000);
    return () => window.clearInterval(timer);
  }, [session?.id, session?.status]);
  useEffect(() => { if (!toast) return; const id = window.setTimeout(() => setToast(""), 2800); return () => clearTimeout(id); }, [toast]);

  const setValue = <K extends keyof SessionDraft,>(key: K, value: SessionDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const beginSetup = () => { setFieldErrors({}); setScreen("setup"); };
  const validate = () => {
    const errors = { goal: !draft.goal.trim(), task: !draft.task.trim(), outcome: !draft.expectedOutcome.trim(), resources: draft.resources.length === 0 };
    setFieldErrors(errors);
    return !Object.values(errors).some(Boolean);
  };
  const startSession = async () => {
    if (!validate()) return;
    try { const next = await azamService.createSession(draft); setSession(next); setShowChallenge(false); setScreen("session"); }
    catch (error) { setToast(error instanceof Error ? error.message : "تعذر إنشاء الجلسة."); }
  };
  const addResource = () => {
    const value = resourceInput.trim(); if (!value) return;
    const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    try { new URL(url); } catch { setToast(lang === "ar" ? "تحقق من الرابط وحاول مرة أخرى." : "Check the link and try again."); return; }
    setValue("resources", [...draft.resources, url]); setResourceInput(""); setFieldErrors((e) => ({ ...e, resources: false }));
  };
  const finishSession = async () => {
    if (!session) return;
    try {
      await azamService.syncSession(session);
      const result = await azamService.completeSession(session.id, accomplishments);
      setSummary({ verdict: result.verdict, message: result.message, focusedMinutes: result.focusedMinutes });
      setSession({ ...session, status: "completed" }); setModal(null); setScreen("summary");
    } catch (error) { setToast(error instanceof Error ? error.message : "تعذر إنهاء الجلسة."); }
  };
  const openChallenge = async () => {
    if (!session) return;
    try { const decision = await azamService.evaluateNavigation(session.id, "https://example.com", challengeText); if (decision.decision === "allow") setToast(decision.message); else setShowChallenge(true); }
    catch (error) { setToast(error instanceof Error ? error.message : "تعذر تقييم الرابط."); }
  };
  const sendChallenge = async () => {
    if (!session) return;
    const lines: AgentMessage[] = [...agentLines, { id: crypto.randomUUID(), role: "user", text: challengeText, createdAt: new Date().toISOString() }];
    try { const reply = await azamService.sendAgentMessage(session.id, lines); setAgentLines([...lines, reply]); setShowChallenge(false); setChallengeText(""); }
    catch (error) { setToast(error instanceof Error ? error.message : "تعذر إرسال الرسالة."); }
  };
  const nav = (next: Screen) => { setScreen(next); setModal(null); };
  const openChat = (mode: "organize" | "companion") => {
    setChatMode(mode);
    if (chatLines.length === 0) setChatLines([{ id: crypto.randomUUID(), role: "agent", text: mode === "organize" ? (lang === "ar" ? "أهلًا! احكي لي ما الذي تريد إنجازه، وموعده، والوقت المتاح لك. سنحوّله معًا إلى خطوات وجلسات تركيز مناسبة." : "Tell me what you need to finish, its deadline, and how much time you have. We’ll turn it into clear tasks and focus sessions.") : (lang === "ar" ? "أنا عزم، معك خطوة بخطوة. ما الذي يشغلك أو تحب أن نرتبه الآن؟" : "I’m Azm, here to help step by step. What would you like to work through or organize?"), createdAt: new Date().toISOString() }]);
    nav("chat");
  };
  const sendChat = async () => {
    const text = chatInput.trim(); if (!text || chatSending) return;
    const userLine: AgentMessage = { id: crypto.randomUUID(), role: "user", text, createdAt: new Date().toISOString() };
    const priorLines = [...chatLines, userLine]; setChatLines(priorLines); setChatInput("");
    setChatSending(true);
    try {
      const response = await azamService.sendPlanningMessage(priorLines, { mode: chatMode, language: lang, goal: draft.goal, task: draft.task, availableWorkMinutes: draft.workMinutes }, chatConversationId);
      setChatConversationId(response.conversationId); setChatLines((lines) => [...lines, response.message]);
    } catch (error) { setToast(error instanceof Error ? error.message : "تعذر إرسال الرسالة."); }
    finally { setChatSending(false); }
  };
  const useStudyPlan = (plan: StudyPlan) => {
    const firstSession = plan.sessions[0];
    const tasks = firstSession.taskIndexes.map((index) => plan.tasks[index]).filter(Boolean);
    setDraft((current) => ({ ...current, goal: plan.goal, task: tasks.map((task) => task.title).join("، "), expectedOutcome: tasks.map((task) => task.outcome).join("؛ "), technique: "custom", workMinutes: firstSession.focusMinutes, breakMinutes: firstSession.breakMinutes }));
    setFieldErrors({});
    setScreen("setup");
  };
  const saveGroup = async () => {
    try { await azamService.createGroup(draft); setGroups((items) => [...items, draft]); setToast(t.saved); }
    catch (error) { setToast(error instanceof Error ? error.message : "تعذر حفظ المجموعة."); }
  };
  const clearAppData = async () => {
    try {
      await azamService.clearData(); setGroups([]); setSession(null); setSummary(null); setChatLines([]); setChatConversationId(undefined); setDraft(initialDraft);
      setToast(lang === "ar" ? "تم مسح بيانات عزم المحلية." : "Local Azm data was cleared.");
    } catch (error) { setToast(error instanceof Error ? error.message : "تعذر مسح البيانات."); }
  };

  return <div className="app" dir={dir}>
    <header className="topbar"><div className="topbar-inner">
      <button className="brand" onClick={() => openChat("companion")} aria-label={lang === "ar" ? "افتح محادثة عزم" : "Open Azm chat"}><Logo/><span><b>عزم</b><small>AZM AI · رفيقك الذكي للدراسة والتركيز</small></span></button>
      {isSidePanel && <button className="button secondary open-tab" onClick={() => {
        const url = window.chrome?.runtime?.getURL("dashboard.html");
        if (url && window.chrome?.tabs) void window.chrome.tabs.create({ url });
        else window.open("/dashboard.html", "_blank", "noopener,noreferrer");
      }}>{lang === "ar" ? "فتح في تبويب" : "Open in tab"}<span aria-hidden="true">↗</span></button>}
      <nav className="nav" aria-label={lang === "ar" ? "التنقل الرئيسي" : "Main navigation"}>
        {([ ["home", t.home, "home"], ["analytics", t.analytics, "chart"], ["settings", t.settings, "settings"] ] as const).map(([id, label, icon]) => <button key={id} className={`nav-item ${screen === id ? "selected" : ""}`} onClick={() => nav(id)}><Icon name={icon}/><span>{label}</span></button>)}
        {session && session.status !== "completed" && <button className="nav-live" onClick={() => nav("session")}><span className="live-dot"/>{formatTime(session.secondsLeft)}<span>{t.session}</span></button>}
        <button className="lang-toggle" onClick={() => setLang(lang === "ar" ? "en" : "ar")} aria-label="Change language">文&nbsp; {t.english}</button>
      </nav>
    </div></header>

    <main className="main">
      {screen === "home" && <>
        <section className="hero panel">
          <Logo/><div className="hero-copy"><h1>{t.greeting}</h1><p>{t.sub}</p></div>
          <button className="button primary hero-cta" onClick={beginSetup}><Icon name="plus"/>{t.newSession}</button>
        </section>

        <section className="section-block"><h2><Icon name="spark"/>{t.quick}</h2><div className="quick-grid">
          <button className="quick-card" onClick={() => openChat("organize")}><span className="quick-icon"><Icon name="target"/></span><div><b>{t.needOrder}</b><p>{lang === "ar" ? "تحدث مع عزم لترتيب مهامك وتقسيمها إلى جلسات." : "Chat with Azm to organize tasks and split them into sessions."}</p></div><span className="quick-action"><Icon name="spark"/>{lang === "ar" ? "رتّبها معي" : "Plan with me"}</span></button>
          <button className="quick-card" onClick={beginSetup}><span className="quick-icon"><Icon name="check"/></span><div><b>{t.ready}</b><p>{lang === "ar" ? "أدخل مهمتك وحدد وقت التركيز." : "Add your task and focus time."}</p></div><span className="quick-action"><Icon name="check"/>{lang === "ar" ? "أعرف ما سأدرس" : "I know my task"}</span></button>
        </div></section>

        {session && session.status !== "completed" && <section className="active-card panel"><span className="status-tag success"><i/> {t.active}</span><div className="active-info"><b>{session.config.goal}</b><p>{session.config.task}</p></div><div className="active-time"><small>{t.timerLeft}</small><b className="digits">{formatTime(session.secondsLeft)}</b></div><button className="button primary" onClick={() => nav("session")}>{t.resume}<Icon name="arrow"/></button></section>}

        <section className="section-block"><div className="section-title-row"><h2><Icon name="spark"/>{t.week}</h2><button className="text-button" onClick={() => nav("analytics")}>{t.analytics}<Icon name="arrow"/></button></div><div className="stats-grid">
          <Stat icon="shield" label={t.support} value={session ? 2 : 0} tone="green"/><Stat icon="shield" label={t.distraction} value={0} tone="rose"/><Stat icon="target" label={t.uncertain} value={0} tone="yellow"/><Stat icon="spark" label={t.interventions} value={session ? 1 : 0} tone="purple"/>
        </div></section>
        <section className="section-block"><div className="section-title-row"><div><h2><Icon name="spark"/>{t.groups}</h2><p className="section-sub">{lang === "ar" ? "احفظ جلساتك المتكررة كصيغ جاهزة وأطلقها بضغطة." : "Save recurring sessions as templates and launch them instantly."}</p></div></div>
          {groups.length === 0 ? <div className="empty-card"><Icon name="target" size={26}/><p>{t.noGroups}</p></div> : <div className="group-grid">{groups.map((g,i)=><article className="group-card" key={`${g.goal}-${i}`}><b>{g.name || g.goal}</b><p>{g.task}</p><small>{g.workMinutes} {t.hour} · {g.resources.length} {t.sources}</small><button className="button secondary" onClick={async()=>{try{const s=await azamService.createSession(g);setSession(s);nav("session");}catch(error){setToast(error instanceof Error?error.message:"تعذر بدء الجلسة.");}}}>{t.resume}</button></article>)}</div>}
        </section>
      </>}

      {screen === "setup" && <>
        <PageHeading title={t.setup} subtitle={lang === "ar" ? "حدد نيتك ومواردك، وسيتولى عزم حماية وقت تركيزك." : "Set your intention and resources. Azm will protect your focus."} back={() => nav("home")} backLabel={t.back}/>
        <div className="setup-grid">
          <div className="form-stack">
            <section className="form-card"><Step n="01" title={t.goal} icon="target"/><Field id="session-name" label={t.sessionName} value={draft.name} onChange={(v)=>setValue("name",v)}/><Field id="goal" label={t.goal} placeholder={t.goalPh} value={draft.goal} error={fieldErrors.goal ? t.goalErr : ""} onChange={(v)=>{setValue("goal",v);if(v.trim())setFieldErrors(e=>({...e,goal:false}));}}/></section>
            <section className="form-card"><Step n="02" title={t.task} icon="check"/><Field id="task" label={t.task} placeholder={t.taskPh} value={draft.task} error={fieldErrors.task ? t.taskErr : ""} onChange={(v)=>{setValue("task",v);if(v.trim())setFieldErrors(e=>({...e,task:false}));}} multiline/></section>
            <section className="form-card"><Step n="03" title={t.outcome} icon="spark"/><Field id="outcome" label={t.outcome} placeholder={t.outcomePh} value={draft.expectedOutcome} error={fieldErrors.outcome ? t.outcomeErr : ""} onChange={(v)=>{setValue("expectedOutcome",v);if(v.trim())setFieldErrors(e=>({...e,outcome:false}));}} multiline/></section>
            <section className="form-card"><Step n="04" title={t.timing} icon="timer"/><div className="choice-row"><Choice active={draft.technique === "pomodoro"} title={t.pomodoro} sub="25 / 5" onClick={()=>{setValue("technique","pomodoro");setValue("workMinutes",25);setValue("breakMinutes",5);}}/><Choice active={draft.technique === "5217"} title="52 / 17" sub={lang === "ar" ? "جلسة طويلة" : "Long focus"} onClick={()=>{setValue("technique","5217");setValue("workMinutes",52);setValue("breakMinutes",17);}}/><Choice active={draft.technique === "custom"} title={t.custom} sub={lang === "ar" ? "حدد الوقت بنفسك" : "Set your own"} onClick={()=>setValue("technique","custom")}/></div>{draft.technique === "custom" && <div className="time-fields"><Field id="work-min" label={t.work} value={String(draft.workMinutes)} type="number" onChange={(v)=>setValue("workMinutes",clamp(Number(v)||1,1,180))}/><Field id="break-min" label={t.rest} value={String(draft.breakMinutes)} type="number" onChange={(v)=>setValue("breakMinutes",clamp(Number(v)||1,1,60))}/></div>}</section>
            <section className="form-card"><Step n="05" title={t.personality} icon="spark"/><div className="choice-row three"><Choice active={draft.personality === "strict"} title={t.strict} onClick={()=>setValue("personality","strict")}/><Choice active={draft.personality === "friend"} title={t.friend} onClick={()=>setValue("personality","friend")}/><Choice active={draft.personality === "philosopher"} title={t.philosopher} onClick={()=>setValue("personality","philosopher")}/></div></section>
            <section className="form-card"><Step n="06" title={t.resources} icon="link"/>{fieldErrors.resources&&<p className="error" role="alert">{t.resourceErr}</p>}<div className="inline-add"><Field id="resource" label={t.inputUrl} placeholder={t.resourcePh} value={resourceInput} onChange={setResourceInput} ltr/><button className="button secondary add-button" onClick={addResource}><Icon name="plus"/>{t.add}</button></div><p className="helper">{lang === "ar" ? "يُسمح بهذه المصادر أثناء الجلسة. يمكنك إضافة رابط محدد أو نطاق." : "These resources are approved during the session. Add a link or domain."}</p>{draft.resources.map((r,i)=><div className="resource-chip" key={r}><Icon name="link" size={15}/><span dir="ltr">{r}</span><button aria-label={t.close} onClick={()=>setValue("resources",draft.resources.filter((_,j)=>j!==i))}><Icon name="close" size={14}/></button></div>)}</section>
            <div className="setup-actions"><button className="button secondary" onClick={()=>void saveGroup()}>{t.save}</button><button className="button primary" onClick={()=>void startSession()}><Icon name="play"/>{t.start}</button></div>
          </div>
          <aside className="setup-aside"><div className="aside-card"><Logo/><b>{lang === "ar" ? "خطوة واضحة، وتركيز أفضل" : "A clear step, better focus"}</b><p>{lang === "ar" ? "ابدأ صغيرًا. سيذكّرك عزم بهدفك ويساعدك على العودة للمهمة." : "Start small. Azm will keep your goal in view and help you return to the task."}</p><div className="aside-divider"/><small>{t.misc}</small></div><div className="aside-card mini"><h3>{t.tree}</h3><div className="tree-illustration">🌱</div><b>{t.pending}</b><div className="tree-track"><span/></div><small>{lang === "ar" ? "تنمو شجرتك كلما حافظت على تركيزك." : "Your tree grows as you keep your focus."}</small></div></aside>
        </div>
      </>}

      {screen === "session" && session && <>
        <PageHeading title={session.config.goal || t.session} subtitle={session.config.task || t.currentTask} back={() => nav("home")} backLabel={t.home}/>
        <div className="session-layout"><div className="session-main">
          <section className="session-hero panel"><div className="session-state"><span className={`status-tag ${session.status === "break" ? "info" : "success"}`}><i/>{session.status === "break" ? t.breakMode : t.active}</span><small>{session.config.technique === "pomodoro" ? "Pomodoro · 25 / 5" : `${session.config.workMinutes} / ${session.config.breakMinutes} ${t.hour}`}</small></div><div className="timer-wrap"><div className="timer-ring"><svg viewBox="0 0 180 180"><circle className="ring-bg" cx="90" cy="90" r="78"/><circle className="ring-progress" cx="90" cy="90" r="78" style={{strokeDashoffset: 490 - ((session.secondsLeft % (session.config.workMinutes*60))/(session.config.workMinutes*60))*490}}/></svg><strong className="digits">{formatTime(session.secondsLeft)}</strong></div><div className="timer-copy"><h2>{session.status === "break" ? t.breakMode : t.round}</h2><p>{t.timerLeft}</p><button className="button secondary small" onClick={()=>setSession({...session,status:session.status === "paused" ? "working" : "paused"})}>{session.status === "paused" ? t.continue : lang === "ar" ? "إيقاف مؤقت" : "Pause"}</button></div></div><div className="session-actions"><button className="button secondary" onClick={()=>setModal("break")}><Icon name="timer"/>{t.takeBreak}</button><button className="button danger-outline" onClick={()=>setModal("end")}><Icon name="close"/>{t.endSession}</button></div></section>
          <section className="session-content panel"><div className="session-label"><Icon name="target"/><span>{t.focus}</span></div><h2>{session.config.goal}</h2><div className="session-label"><Icon name="check"/><span>{t.currentTask}</span></div><p className="task-text">{session.config.task}</p><div className="session-label"><Icon name="spark"/><span>{t.outcomeLabel}</span></div><p className="task-text">{session.config.expectedOutcome}</p><div className="task-list"><b>{t.tasks}</b>{[t.taskOne,t.taskTwo,t.taskThree].map((task,i)=><button className={`task-row ${i<session.completedTasks?"task-done":""}`} key={task} onClick={()=>setSession({...session,completedTasks:session.completedTasks === i ? i+1 : i})}><span className="checkbox">{i<session.completedTasks?<Icon name="check" size={13}/>:null}</span>{task}</button>)}</div><div className="inline-agent"><div><Logo small/><div><b>عزم</b><small>{lang === "ar" ? "خطوة أوضح، وتركيز أفضل" : "A clearer step, better focus"}</small></div></div><button className="button secondary small" onClick={()=>openChat("companion")}>{lang === "ar"?"افتح محادثة عزم":"Chat with Azm"}<Icon name="spark"/></button></div></section>
          <section className="session-content panel"><div className="section-title-row"><h2><Icon name="link"/>{t.resources}</h2><button className="text-button" onClick={()=>setModal("source")}>{t.sourceRequest}<Icon name="plus"/></button></div>{session.config.resources.map(r=><div className="resource-row" key={r}><span className="resource-dot"/><span dir="ltr">{r}</span><span className="status-tag success">{t.supportStatus}</span></div>)}</section>
          {showChallenge&&<section className="challenge panel"><span className="status-tag warn">{t.blocked}</span><h2>{t.uncertainStatus}</h2><p>{lang === "ar"?"المورد المطلوب يحتاج توضيحًا قبل المتابعة.":"This destination needs a little context before continuing."}</p><Field id="challenge-reason" label={t.explain} value={challengeText} onChange={setChallengeText} multiline/><div className="button-row"><button className="button primary" onClick={()=>void sendChallenge()}>{t.send}</button><button className="button secondary" onClick={()=>setShowChallenge(false)}>{t.goBack}</button></div></section>}
        </div><aside className="session-side"><div className="tree-card panel"><div className="section-title-row"><h3>{t.tree}</h3><span className="status-tag success">{Math.min(99,Math.floor(session.focusedSeconds/60)*4+2)}%</span></div><div className="tree-illustration large">{session.focusedSeconds>900?"🌳":"🌱"}</div><b>{session.focusedSeconds>900?(lang === "ar"?"شجرة صغيرة مكتملة":"A growing tree"):t.pending}</b><div className="tree-track"><span style={{width:`${Math.min(100,Math.floor(session.focusedSeconds/60)*4+2)}%`}}/></div><small>{lang === "ar"?"تنمو شجرتك كلما حافظت على تركيزك.":"Your tree grows as your focus builds."}</small></div><div className="mini-stats panel"><h3>{t.week}</h3><Stat icon="shield" label={t.support} value={2} tone="green"/><Stat icon="spark" label={t.interventions} value={1} tone="purple"/></div><div className="panel"><h3>{t.sourceRequest}</h3><p className="muted">{t.misc}</p><button className="button secondary full" onClick={()=>setModal("source")}>{t.submit}</button></div></aside></div>
      </>}

      {screen === "chat" && <>
        <PageHeading title={lang === "ar" ? "محادثة عزم" : "Chat with Azm"} subtitle={chatMode === "organize" ? (lang === "ar" ? "نرتب مهامك ونحوّل هدفك إلى جلسات قابلة للإنجاز." : "Organize your tasks and turn your goal into focus sessions.") : (lang === "ar" ? "مساعدك حاضر لترتيب أفكارك ومساندتك." : "Your companion for planning and support.")} back={() => nav(session && session.status !== "completed" ? "session" : "home")} backLabel={session && session.status !== "completed" ? t.session : t.home}/>
        <section className="chat-panel panel">
          <div className="chat-header"><div><Logo small/><span><b>عزم</b><small>{chatMode === "organize" ? (lang === "ar" ? "مساعد ترتيب المهام" : "Task planning assistant") : t.sub}</small></span></div><span className="status-tag info">{lang === "ar" ? "محادثة" : "Chat"}</span></div>
          <div className="chat-thread" aria-live="polite">{chatLines.map((line) => <div key={line.id} className={`chat-message ${line.role === "user" ? "from-user" : "from-agent"}`}><span>{line.role === "agent" ? "عزم" : (lang === "ar" ? "أنت" : "You")}</span><p>{line.text}</p>{line.plan && <div className="study-plan-card"><b>{lang === "ar" ? "الخطة المقترحة" : "Suggested plan"}</b><p>{line.plan.summary}</p><ol>{line.plan.tasks.map((task, index) => <li key={`${index}-${task.title}`}><span>{task.title}</span><small>{task.durationMinutes} {lang === "ar" ? "دقيقة" : "min"} · {task.outcome}</small></li>)}</ol><div className="plan-session-list">{line.plan.sessions.map((item, index) => <span key={index}>{lang === "ar" ? `الجلسة ${index + 1}` : `Session ${index + 1}`} · {item.focusMinutes}/{item.breakMinutes} {lang === "ar" ? "دقيقة تركيز/راحة" : "focus/break min"}</span>)}</div><button className="button secondary small" onClick={() => useStudyPlan(line.plan!)}>{lang === "ar" ? "ابدأ بإعداد الجلسة الأولى" : "Set up the first session"}<Icon name="arrow"/></button></div>}</div>)}{chatSending && <div className="chat-message from-agent"><span>عزم</span><p>{lang === "ar" ? "أرتب أفكارك…" : "Thinking through your plan…"}</p></div>}
          <small className="chat-preview-note">{isAiConfigured ? (lang === "ar" ? "يرسل عزم رسائلك إلى خدمة الذكاء الاصطناعي لمعالجتها. خطتك وبيانات جلستك تبقى في هذا المتصفح." : "Azm sends your messages to its AI service. Your plans and study data stay in this browser.") : (lang === "ar" ? "هذه معاينة للمحادثة؛ ستعمل إجابات الذكاء الاصطناعي بعد نشر الخدمة." : "Chat preview. AI replies will work after the service is deployed.")}</small>
          </div>
          <div className="chat-suggestions">{(chatMode === "organize" ? (lang === "ar" ? ["عندي اختبار الأسبوع القادم", "ساعدني أقسم مشروعًا" ] : ["I have an exam next week", "Help me split a project"]) : (lang === "ar" ? ["ساعدني أبدأ", "أحتاج ترتيب وقتي"] : ["Help me get started", "Help me plan my time"])).map((suggestion) => <button key={suggestion} className="button secondary small" onClick={() => setChatInput(suggestion)}>{suggestion}</button>)}</div>
          <form className="chat-compose" onSubmit={(event) => { event.preventDefault(); void sendChat(); }}><textarea aria-label={lang === "ar" ? "اكتب رسالتك لعزم" : "Write a message to Azm"} value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder={lang === "ar" ? "اكتب هدفك أو ما تحتاج المساعدة فيه…" : "Describe your goal or what you need help with…"} rows={2}/><button className="button primary" type="submit" disabled={!chatInput.trim() || chatSending}>{chatSending ? (lang === "ar" ? "جارٍ التفكير…" : "Thinking…") : (lang === "ar" ? "إرسال" : "Send")}<Icon name="arrow"/></button></form>
          {chatMode === "organize" && <button className="text-button chat-continue" onClick={() => { const lastUserMessage = [...chatLines].reverse().find((line) => line.role === "user")?.text; if (!draft.goal.trim() && lastUserMessage) setDraft((current) => ({ ...current, goal: lastUserMessage })); beginSetup(); }}>{lang === "ar" ? "متابعة إلى إعداد الجلسة" : "Continue to session setup"}<Icon name="arrow"/></button>}
        </section>
      </>}

      {screen === "summary" && <><PageHeading title={t.summary} subtitle={t.sessionComplete} back={()=>nav("home")} backLabel={t.home}/><section className="summary-banner panel"><span className="summary-trophy">✦</span><div><span className="status-tag success">{t.completed}</span><h2>{summary?.verdict === "achieved"?t.achieved:t.partial}</h2><p>{summary?.message}</p></div></section><div className="stats-grid summary-stats"><Stat icon="timer" label={t.hours} value={`${summary?.focusedMinutes ?? 24} ${t.hour}`} tone="purple"/><Stat icon="check" label={t.tasks} value={`${session?.completedTasks ?? 2} / ${session?.totalTasks ?? 3}`} tone="green"/><Stat icon="link" label={t.statSource} value={session?.config.resources.length ?? 0} tone="blue"/><Stat icon="spark" label={t.interventions} value={session?.interventions ?? 1} tone="yellow"/></div><section className="panel report-panel"><h2>{t.review}</h2><p>{t.accomplished}</p><blockquote>{accomplishments || session?.config.expectedOutcome}</blockquote><div className="button-row"><button className="button primary" onClick={()=>{setDraft(initialDraft);setFieldErrors({});nav("setup");}}>{t.newAgain}<Icon name="plus"/></button><button className="button secondary" onClick={()=>nav("home")}>{t.returnHome}</button></div></section></>}

      {screen === "analytics" && <><PageHeading title={t.analyticsTitle} subtitle={t.thisWeek}/><div className="stats-grid analytics-stats"><Stat icon="timer" label={t.hours} value={session?"0.4":"0"} tone="purple"/><Stat icon="check" label={t.sessions} value={session?"1":"0"} tone="green"/><Stat icon="link" label={t.statSource} value={session?.config.resources.length ?? 0} tone="blue"/><Stat icon="spark" label={t.interventions} value={session?1:0} tone="yellow"/></div><section className="panel chart-panel"><h2>{t.thisWeek}</h2>{session?<div className="bars">{[35,58,42,72,50,90,61].map((h,i)=><div className="bar-col" key={i}><span className="bar" style={{height:`${h}%`}}/><small>{["س","ح","ن","ث","ر","خ","ج"][i]}</small></div>)}</div>:<div className="empty-card">{t.empty}</div>}</section><section className="panel report-panel"><h2>{t.interventions}</h2><div className="resource-row"><span className="status-tag success">{t.supportStatus}</span><span>{session?.config.resources[0] ?? t.noGroups}</span></div></section></>}

      {screen === "settings" && <><PageHeading title={t.settingsTitle} subtitle={t.privacy}/><div className="settings-stack"><section className="panel setting-row"><div><h2>{t.language}</h2><p>{lang === "ar"?"العربية (RTL) أو English (LTR)":"Arabic (RTL) or English (LTR)"}</p></div><div className="segmented"><button className={lang === "ar"?"on":""} onClick={()=>setLang("ar")}>{t.Arabic}</button><button className={lang === "en"?"on":""} onClick={()=>setLang("en")}>English</button></div></section><section className="panel setting-row"><div><h2>{t.profile}</h2><p>{lang === "ar"?"تتغير نبرة عزم فقط، لا قواعد الحماية.":"Changes Azm’s tone, not its protection rules."}</p></div><div className="segmented"><button onClick={()=>setDraft(d=>({...d,personality:"strict"}))}>{t.strict}</button><button className="on">{t.friend}</button><button onClick={()=>setDraft(d=>({...d,personality:"philosopher"}))}>{t.philosopher}</button></div></section><section className="panel setting-row"><div><h2>{t.encouragement}</h2><p>{lang === "ar"?"رسائل قصيرة وغير متكررة.":"Short, occasional messages."}</p></div><Toggle initial/></section><section className="panel setting-row"><div><h2>{t.protection}</h2><p>{lang === "ar"?"التدخل فقط عند انحراف واضح عن الهدف.":"Intervene only when activity drifts from the goal."}</p></div><Toggle/></section><section className="panel setting-row"><div><h2>{t.clear}</h2><p>{t.resetWarning}</p></div><button className="button danger-outline" onClick={()=>void clearAppData()}>{t.clear}</button></section></div></>}

      <footer className="footer"><div><Logo small/><span><b>AZM AI</b><small>{t.sub}</small></span></div><span>نسخة واجهات أولية · ربط الخدمات قيد التنفيذ</span></footer>
    </main>

    <button className="chat-fab" onClick={() => openChat("companion")} aria-label={lang === "ar" ? "افتح محادثة عزم" : "Open Azm chat"}><Logo/></button>
    {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(e)=>{if(e.target===e.currentTarget)setModal(null);}}><section className="modal panel" role="dialog" aria-modal="true" aria-labelledby="modal-heading"><button className="icon-button modal-close" onClick={()=>setModal(null)} aria-label={t.close}><Icon name="close"/></button><span className={`status-tag ${modal === "end" ? "warn" : "info"}`}>{modal === "source" ? t.sourceRequest : modal === "end" ? t.endTitle : t.breakTitle}</span><h2 id="modal-heading">{modal === "source" ? t.sourceModal : modal === "end" ? t.dialogEnd : t.breakTitle}</h2>
      {modal === "break" && <><Field id="break-reason" label={t.reason} placeholder={t.reasonPh} value={reason} onChange={setReason} multiline/><p className="muted">{lang === "ar"?"يراجع عزم التقدم قبل اقتراح استراحة.":"Azm considers your progress before granting a break."}</p><button className="button primary full" onClick={async()=>{if(session){try{const result=await azamService.requestBreak(session.id,reason);if(result.granted){setSession({...session,status:"break",secondsLeft:result.minutes*60});setModal(null);setToast(result.message);}}catch(error){setToast(error instanceof Error?error.message:"تعذر طلب الاستراحة.");}}}}>{t.allow}</button></>}
      {modal === "end" && <><Field id="accomplishments" label={t.accomplished} placeholder={t.accomplishedPh} value={accomplishments} onChange={setAccomplishments} multiline/><div className="button-row"><button className="button primary" onClick={()=>void finishSession()}>{t.yesEnd}</button><button className="button secondary" onClick={()=>setModal(null)}>{t.cancel}</button></div></>}
      {modal === "source" && <><Field id="source-url" label={t.sourceUrl} placeholder={t.resourcePh} value={resourceInput} onChange={setResourceInput} ltr/><Field id="source-reason" label={t.sourceReason} placeholder={t.explain} value={reason} onChange={setReason} multiline/><button className="button primary full" onClick={()=>{addResource();setReason("");setModal(null);}}>{t.submit}</button></>}
    </section></div>}
    {toast&&<div role="status" className="toast"><Icon name="spark"/>{toast}</div>}
  </div>;
}

function clamp(n:number,min:number,max:number){return Math.min(max,Math.max(min,n));}
function PageHeading({title,subtitle,back,backLabel}:{title:string;subtitle:string;back?:()=>void;backLabel?:string}){return <div className="page-heading">{back&&<button className="back-button" onClick={back}><Icon name="arrow"/>{backLabel}</button>}<div><h1>{title}</h1><p>{subtitle}</p></div></div>;}
function Step({n,title,icon}:{n:string;title:string;icon:string}){return <div className="step-heading"><span>{n}</span><Icon name={icon}/><h2>{title}</h2></div>;}
function Field({id,label,value,onChange,placeholder="",error,type="text",multiline=false,ltr=false}:{id:string;label:string;value:string;onChange:(v:string)=>void;placeholder?:string;error?:string;type?:string;multiline?:boolean;ltr?:boolean}){const attrs={id,value,placeholder,onChange:(e:ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>onChange(e.target.value),dir:ltr?"ltr" as const:"auto" as const,"aria-invalid":Boolean(error),"aria-describedby":error?`${id}-error`:undefined};return <label className="field" htmlFor={id}><span>{label}</span>{multiline?<textarea {...attrs} rows={3}/>:<input {...attrs} type={type} min={type==="number"?1:undefined} max={type==="number"?180:undefined} />}{error&&<small className="error" id={`${id}-error`} role="alert">{error}</small>}</label>;}
function Choice({active,title,sub,onClick}:{active:boolean;title:string;sub?:string;onClick:()=>void}){return <button type="button" aria-pressed={active} className={`choice ${active?"active":""}`} onClick={onClick}><span className="choice-radio"/><b>{title}</b>{sub&&<small>{sub}</small>}</button>;}
function Stat({icon,label,value,tone}:{icon:string;label:string;value:string|number;tone:string}){return <article className="stat-card"><span className={`stat-icon ${tone}`}><Icon name={icon}/></span><div><small>{label}</small><b className={`stat-value ${tone}`}>{value}</b></div></article>;}
function Toggle({initial=false}:{initial?:boolean}){const [on,setOn]=useState(initial);return <button role="switch" aria-checked={on} className={`toggle ${on?"enabled":""}`} onClick={()=>setOn(!on)}><span/></button>;}
