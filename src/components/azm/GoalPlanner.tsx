"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAzm } from "@/lib/azm/store";
import {
  apiApprovePlan,
  apiCancelPlan,
  apiCreatePlanPreview,
  apiGetGoals,
  apiUpdateTask,
  type AiPlan,
  type SavedGoal,
} from "@/lib/azm/api";
import { Check, Circle, Loader2, Plus, Save, Sparkles, Trash2, X } from "lucide-react";

export function GoalPlanner() {
  const store = useAzm();
  const lang = store.lang;
  const ar = lang === "ar";
  const [prompt, setPrompt] = useState("");
  const [conversationId, setConversationId] = useState<string>();
  const [actionId, setActionId] = useState<string>();
  const [plan, setPlan] = useState<AiPlan | null>(null);
  const [goals, setGoals] = useState<SavedGoal[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refreshGoals = useCallback(async () => {
    try { setGoals((await apiGetGoals()).goals); }
    catch { setError(ar ? "تعذر تحميل الأهداف والمهام المحفوظة." : "Could not load saved goals and tasks."); }
  }, [ar]);

  useEffect(() => { void refreshGoals(); }, [refreshGoals]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!prompt.trim() || busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await apiCreatePlanPreview(prompt.trim(), conversationId);
      setConversationId(result.conversationId);
      if (result.status === "needs_clarification") {
        setNotice(result.reply);
        setPlan(null); setActionId(undefined);
      } else if (result.status === "preview" && result.plan && result.actionId) {
        setPlan(result.plan); setActionId(result.actionId); setNotice(result.reply);
      }
      setPrompt("");
    } catch (e) {
      setError(e instanceof Error ? e.message : (ar ? "فشل إنشاء المعاينة." : "Could not create a plan preview."));
    } finally { setBusy(false); }
  };

  const cancel = async () => {
    if (!actionId || busy) return;
    setBusy(true);
    try { await apiCancelPlan(actionId); setPlan(null); setActionId(undefined); setNotice(ar ? "أُلغيت المعاينة ولم تُحفظ أي مهام." : "Preview cancelled. No tasks were saved."); }
    catch (e) { setError(e instanceof Error ? e.message : "Cancel failed."); }
    finally { setBusy(false); }
  };

  const approve = async () => {
    if (!actionId || !plan || busy) return;
    setBusy(true); setError("");
    try {
      await apiApprovePlan(actionId, plan);
      setPlan(null); setActionId(undefined); setConversationId(undefined);
      setNotice(ar ? "تم حفظ الهدف والمهام فعليًا في قاعدة البيانات." : "Goal and tasks were saved to the database.");
      await refreshGoals();
    } catch (e) { setError(e instanceof Error ? e.message : (ar ? "فشل الحفظ." : "Saving failed.")); }
    finally { setBusy(false); }
  };

  const launchTask = async (goal: SavedGoal, task: SavedGoal["tasks"][number]) => {
    if (store.active) { setError(ar ? "أنه جلسة التركيز الحالية قبل بدء مهمة أخرى." : "End the current focus session before starting another task."); return; }
    store.resetDraft();
    store.setDraft({
      goal: goal.goal.title,
      task: task.title,
      expectedOutcome: task.expectedOutcome || task.completionCriteria || "",
      taskType: task.taskType || "general",
      taskId: task.id,
      workMinutes: Math.max(5, Math.min(180, Math.round(task.estimatedMinutes || 25))),
    });
    await store.startSession();
  };

  const toggleTask = async (taskId: string, completed: boolean) => {
    try {
      await apiUpdateTask(taskId, completed ? "pending" : "completed");
      await refreshGoals();
    } catch (e) { setError(e instanceof Error ? e.message : "Task update failed."); }
  };

  return (
    <section className="flex flex-col gap-4 rounded-[18px] border border-[#8B5CF6]/25 bg-[#130C22] p-5 md:p-6">
      <div className="flex items-center gap-2">
        <Sparkles size={20} className="text-[#A78BFA]" />
        <div>
          <h2 className="text-[18px] font-bold text-[#F4F0FC]">{ar ? "مخطط الأهداف الذكي" : "AI Goal Planner"}</h2>
          <p className="text-[12px] text-[#A79BC8]">{ar ? "حوّل هدفك إلى مهام قابلة للتنفيذ، ثم راجعها قبل الحفظ." : "Turn a goal into actionable tasks, then review before saving."}</p>
        </div>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-2">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
          maxLength={2000}
          placeholder={ar ? "مثال: أريد تعلم Flutter خلال 30 يومًا، ساعتين يوميًا..." : "Example: I want to learn Flutter in 30 days, two hours per day..."}
          className="w-full resize-y rounded-xl border border-[#A79BC8]/25 bg-[#0D0818] px-3.5 py-3 text-sm text-[#F4F0FC] outline-none focus:border-[#8B5CF6]"
        />
        <div className="flex justify-end">
          <button disabled={!prompt.trim() || busy} className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {ar ? "حلّل وأنشئ معاينة" : "Analyze and preview"}
          </button>
        </div>
      </form>

      {notice && <p className="whitespace-pre-wrap rounded-lg border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 p-3 text-sm text-[#D8CCF5]">{notice}</p>}
      {error && <p role="alert" className="rounded-lg border border-[#FB7185]/30 bg-[#FB7185]/10 p-3 text-sm text-[#FDA4AF]">{error}</p>}

      {plan && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#34D399]/25 bg-[#0D0818] p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-[#F4F0FC]">{ar ? "معاينة قبل الحفظ" : "Review before saving"}</h3>
            <span className="text-xs text-[#FBBF24]">{ar ? "غير محفوظة" : "Not saved"}</span>
          </div>
          <label className="flex flex-col gap-1 text-xs text-[#A79BC8]">
            {ar ? "الهدف" : "Goal"}
            <input value={plan.goal.title} onChange={(e) => setPlan({ ...plan, goal: { ...plan.goal, title: e.target.value } })} className="rounded-lg border border-[#A79BC8]/25 bg-[#1A1230] px-3 py-2 text-sm text-white" />
          </label>
          <label className="flex flex-col gap-1 text-xs text-[#A79BC8]">
            {ar ? "وصف الهدف" : "Goal description"}
            <textarea value={plan.goal.description || ""} onChange={(e) => setPlan({ ...plan, goal: { ...plan.goal, description: e.target.value } })} rows={2} className="rounded-lg border border-[#A79BC8]/25 bg-[#1A1230] px-3 py-2 text-sm text-white" />
          </label>

          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-[#F4F0FC]">{ar ? "المراحل" : "Milestones"}</h4>
            <button type="button" onClick={() => setPlan({ ...plan, milestones: [...plan.milestones, { title: ar ? "مرحلة جديدة" : "New milestone" }] })} className="text-xs text-[#A78BFA]"> <Plus size={13} className="inline" /> {ar ? "إضافة مرحلة" : "Add milestone"}</button>
          </div>
          {plan.milestones.map((m, i) => (
            <div key={i} className="flex gap-2">
              <input value={m.title} onChange={(e) => setPlan({ ...plan, milestones: plan.milestones.map((x, n) => n === i ? { ...x, title: e.target.value } : x) })} className="min-w-0 flex-1 rounded-lg border border-[#A79BC8]/20 bg-[#1A1230] px-3 py-2 text-sm text-white" />
              <button type="button" aria-label={ar ? "حذف المرحلة" : "Remove milestone"} onClick={() => setPlan({ ...plan, milestones: plan.milestones.filter((_, n) => n !== i), tasks: plan.tasks.map((t) => ({ ...t, milestoneIndex: t.milestoneIndex == null ? null : t.milestoneIndex === i ? null : t.milestoneIndex > i ? t.milestoneIndex - 1 : t.milestoneIndex })) })} className="rounded-lg p-2 text-[#FDA4AF]"><Trash2 size={15} /></button>
            </div>
          ))}

          <div className="flex items-center justify-between pt-1">
            <h4 className="text-sm font-bold text-[#F4F0FC]">{ar ? `المهام (${plan.tasks.length})` : `Tasks (${plan.tasks.length})`}</h4>
            <button type="button" onClick={() => setPlan({ ...plan, tasks: [...plan.tasks, { title: ar ? "مهمة جديدة" : "New task", estimatedMinutes: 30, priority: "medium", taskType: "general", subtasks: [], dependencies: [] }] })} className="text-xs text-[#A78BFA]"><Plus size={13} className="inline" /> {ar ? "إضافة مهمة" : "Add task"}</button>
          </div>
          {plan.tasks.map((task, i) => (
            <div key={i} className="flex flex-col gap-2 rounded-lg border border-[#A79BC8]/15 bg-[#1A1230]/65 p-3">
              <div className="flex gap-2">
                <input value={task.title} onChange={(e) => setPlan({ ...plan, tasks: plan.tasks.map((t, n) => n === i ? { ...t, title: e.target.value } : t) })} className="min-w-0 flex-1 rounded-lg border border-[#A79BC8]/20 bg-[#0D0818] px-3 py-2 text-sm text-white" />
                <button type="button" aria-label={ar ? "حذف المهمة" : "Remove task"} onClick={() => setPlan((current) => { const tasks = current!.tasks.filter((_, n) => n !== i); return { ...current!, tasks: tasks.map((t) => ({ ...t, dependencies: (t.dependencies || []).filter((d) => d !== i).map((d) => d > i ? d - 1 : d) })) }; })} className="rounded-lg p-2 text-[#FDA4AF]"><Trash2 size={15} /></button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1 text-[11px] text-[#A79BC8]">{ar ? "المدة بالدقائق" : "Duration (minutes)"}
                  <input type="number" min={5} max={600} value={task.estimatedMinutes} onChange={(e) => setPlan({ ...plan, tasks: plan.tasks.map((t, n) => n === i ? { ...t, estimatedMinutes: Number(e.target.value) } : t) })} className="rounded-lg border border-[#A79BC8]/20 bg-[#0D0818] px-3 py-2 text-sm text-white" />
                </label>
                <label className="flex flex-col gap-1 text-[11px] text-[#A79BC8]">{ar ? "الأولوية" : "Priority"}
                  <select value={task.priority || "medium"} onChange={(e) => setPlan({ ...plan, tasks: plan.tasks.map((t, n) => n === i ? { ...t, priority: e.target.value as "low" | "medium" | "high" } : t) })} className="rounded-lg border border-[#A79BC8]/20 bg-[#0D0818] px-3 py-2 text-sm text-white">
                    <option value="low">{ar ? "منخفضة" : "Low"}</option><option value="medium">{ar ? "متوسطة" : "Medium"}</option><option value="high">{ar ? "عالية" : "High"}</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-1 text-[11px] text-[#A79BC8]">{ar ? "النتيجة المتوقعة" : "Expected outcome"}
                <input value={task.expectedOutcome || ""} onChange={(e) => setPlan({ ...plan, tasks: plan.tasks.map((t, n) => n === i ? { ...t, expectedOutcome: e.target.value } : t) })} className="rounded-lg border border-[#A79BC8]/20 bg-[#0D0818] px-3 py-2 text-sm text-white" />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-[#A79BC8]">{ar ? "المهام الفرعية، كل واحدة في سطر" : "Subtasks, one per line"}
                <textarea rows={2} value={(task.subtasks || []).join("\n")} onChange={(e) => setPlan({ ...plan, tasks: plan.tasks.map((t, n) => n === i ? { ...t, subtasks: e.target.value.split("\n").slice(0, 10).map((v) => v.trim()).filter(Boolean) } : t) })} className="rounded-lg border border-[#A79BC8]/20 bg-[#0D0818] px-3 py-2 text-sm text-white" />
              </label>
            </div>
          ))}
          <div className="flex flex-wrap gap-2 pt-2">
            <button type="button" disabled={busy || !plan.goal.title.trim() || !plan.tasks.length || plan.tasks.some((t) => !t.title.trim() || !Number.isInteger(t.estimatedMinutes) || t.estimatedMinutes < 5 || t.estimatedMinutes > 600)} onClick={() => void approve()} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Save size={16} />{ar ? "أوافق على الحفظ" : "Approve and save"}</button>
            <button type="button" disabled={busy} onClick={() => void cancel()} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#FDA4AF]/30 px-4 py-2.5 text-sm text-[#FDA4AF] disabled:opacity-50"><X size={16} />{ar ? "إلغاء" : "Cancel"}</button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 pt-2">
        <h3 className="font-bold text-[#F4F0FC]">{ar ? "أهدافك ومهامك المحفوظة" : "Saved goals and tasks"}</h3>
        {goals.length === 0 ? <p className="text-sm text-[#A79BC8]">{ar ? "لا توجد أهداف محفوظة حتى الآن." : "No saved goals yet."}</p> : goals.map((goal) => (
          <div key={goal.id} className="rounded-xl border border-[#A79BC8]/15 bg-[#0D0818] p-3">
            <h4 className="font-bold text-[#F4F0FC]">{goal.goal.title}</h4>
            {goal.goal.description && <p className="mt-1 text-xs text-[#A79BC8]">{goal.goal.description}</p>}
            <div className="mt-3 flex flex-col gap-2">
              {goal.tasks.map((task) => (
                <div key={task.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-[#1A1230]/70 p-2">
                  <button type="button" onClick={() => void toggleTask(task.id, task.status === "completed")} className="text-[#A78BFA]" aria-label={ar ? "تغيير حالة المهمة" : "Toggle task status"}>{task.status === "completed" ? <Check size={17} /> : <Circle size={17} />}</button>
                  <span className={`min-w-0 flex-1 text-sm ${task.status === "completed" ? "text-[#A79BC8] line-through" : "text-[#F4F0FC]"}`}>{task.title}</span>
                  <span className="text-[11px] text-[#A79BC8]">{task.estimatedMinutes} {ar ? "د" : "min"}</span>
                  <button type="button" disabled={Boolean(store.active)} onClick={() => void launchTask(goal, task)} className="rounded-lg bg-[#7C3AED]/20 px-2.5 py-1.5 text-xs font-semibold text-[#C4B5FD] disabled:opacity-40">{ar ? "بدء جلسة" : "Start focus"}</button>
                  {task.subtasks && task.subtasks.length > 0 && <ul className="w-full list-disc ps-8 text-xs text-[#A79BC8]">{task.subtasks.map((sub) => <li key={sub.id}>{sub.title}</li>)}</ul>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
