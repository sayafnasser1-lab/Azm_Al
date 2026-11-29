import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getOrCreateProfile } from "@/lib/azm/server/profile";

export const runtime = "nodejs";

type PlanData = {
  goal: { title: string; description?: string; targetDate?: string | null };
  milestones?: Array<{ title: string; description?: string }>;
  tasks: Array<{
    title: string; description?: string; priority?: string; estimatedMinutes: number;
    scheduledAt?: string | null; taskType?: string; expectedOutcome?: string;
    completionCriteria?: string; milestoneIndex?: number | null; subtasks?: string[]; dependencies?: number[];
  }>;
};

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const profile = await getOrCreateProfile(req.headers.get("x-azm-profile"));
    const { id } = await context.params;
    const body = await req.json().catch(() => ({})) as Record<string, unknown>;
    if (body.approved !== true) return NextResponse.json({ error: "explicit_approval_required" }, { status: 400 });
    const action = await db.aiProposedAction.findFirst({ where: { id, profileId: profile.id } });
    if (!action) return NextResponse.json({ error: "proposal_not_found" }, { status: 404 });
    if (action.status === "applied" && action.appliedGoalId) {
      const goal = await db.goal.findFirst({ where: { id: action.appliedGoalId, profileId: profile.id }, include: { milestones: true, tasks: true } });
      return NextResponse.json({ status: "already_applied", goal });
    }
    if (action.status !== "pending") return NextResponse.json({ error: "proposal_not_pending", status: action.status }, { status: 409 });
    const plan = (body.plan && typeof body.plan === "object" ? body.plan : JSON.parse(action.payloadJson)) as PlanData;
    if (!plan.goal?.title || typeof plan.goal.title !== "string" || !Array.isArray(plan.tasks) || plan.tasks.length < 1 || plan.tasks.length > 40) {
      return NextResponse.json({ error: "stored_proposal_invalid" }, { status: 409 });
    }
    if (plan.tasks.some((task) => !task || typeof task.title !== "string" || !task.title.trim() || !Number.isInteger(task.estimatedMinutes) || task.estimatedMinutes < 5 || task.estimatedMinutes > 600)) {
      return NextResponse.json({ error: "edited_plan_invalid" }, { status: 400 });
    }
    if (plan.milestones && (!Array.isArray(plan.milestones) || plan.milestones.length > 12 || plan.milestones.some((m) => !m || typeof m.title !== "string" || !m.title.trim()))) {
      return NextResponse.json({ error: "edited_milestones_invalid" }, { status: 400 });
    }

    const result = await db.$transaction(async (tx) => {
      const claimed = await tx.aiProposedAction.updateMany({ where: { id: action.id, profileId: profile.id, status: "pending" }, data: { status: "approved", approvedAt: new Date() } });
      if (claimed.count !== 1) throw new Error("PROPOSAL_ALREADY_CLAIMED");
      const goal = await tx.goal.create({ data: {
        profileId: profile.id,
        title: plan.goal.title.trim().slice(0, 160),
        description: (plan.goal.description ?? "").slice(0, 1000),
        targetDate: plan.goal.targetDate ? new Date(plan.goal.targetDate) : null,
      } });
      const milestones = [] as Array<{ id: string }>;
      for (let i = 0; i < (plan.milestones ?? []).length; i++) {
        const m = plan.milestones![i]!;
        milestones.push(await tx.milestone.create({ data: { goalId: goal.id, title: m.title.slice(0, 120), description: (m.description ?? "").slice(0, 500), sortOrder: i } }));
      }
      const tasks = [] as Array<{ id: string; title: string }>;
      for (let i = 0; i < plan.tasks.length; i++) {
        const t = plan.tasks[i]!;
        const milestoneId = Number.isInteger(t.milestoneIndex) && t.milestoneIndex! >= 0 ? milestones[t.milestoneIndex!]?.id ?? null : null;
        tasks.push(await tx.task.create({ data: {
          goalId: goal.id, milestoneId,
          title: t.title.trim().slice(0, 160), description: (t.description ?? "").slice(0, 600),
          priority: ["low", "medium", "high"].includes(t.priority ?? "") ? t.priority! : "medium",
          estimatedMinutes: Math.max(5, Math.min(600, Math.round(t.estimatedMinutes))),
          scheduledAt: t.scheduledAt ? new Date(t.scheduledAt) : null,
          taskType: (t.taskType ?? "general").slice(0, 50),
          expectedOutcome: (t.expectedOutcome ?? "").slice(0, 300),
          completionCriteria: (t.completionCriteria ?? "").slice(0, 300),
          subtasksJson: JSON.stringify((t.subtasks ?? []).slice(0, 10)),
          dependenciesJson: JSON.stringify((t.dependencies ?? []).filter((n) => Number.isInteger(n) && n >= 0 && n < i)),
        } }));
        const subtasks = (t.subtasks ?? []).slice(0, 10).map((title, sortOrder) => ({
          taskId: tasks[i]!.id,
          title: String(title).slice(0, 120),
          sortOrder,
        }));
        if (subtasks.length) await tx.subtask.createMany({ data: subtasks });
      }
      for (let i = 0; i < plan.tasks.length; i++) {
        for (const dependencyIndex of [...new Set((plan.tasks[i]!.dependencies ?? []).filter((n) => Number.isInteger(n) && n >= 0 && n < i))]) {
          const dependency = tasks[dependencyIndex];
          const dependent = tasks[i];
          if (dependency && dependent) await tx.taskDependency.create({ data: { taskId: dependent.id, dependsOnTaskId: dependency.id } });
        }
      }
      await tx.aiProposedAction.update({ where: { id: action.id }, data: { status: "applied", appliedAt: new Date(), appliedGoalId: goal.id } });
      return { goal, milestones, tasks };
    });
    return NextResponse.json({ status: "applied", ...result });
  } catch (error) {
    if (error instanceof Error && error.message === "PROPOSAL_ALREADY_CLAIMED") return NextResponse.json({ error: "proposal_already_processed" }, { status: 409 });
    console.error("[api/ai/plans/approve] failed:", error);
    return NextResponse.json({ error: "plan_save_failed", message: "فشل حفظ الخطة. لم يتم تأكيد نجاح العملية." }, { status: 500 });
  }
}
