/* Create a study session (profile-scoped, level snapshot) */

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getOrCreateProfile } from "@/lib/azm/server/profile";
import { normalizeLevel } from "@/lib/azm/policy";
import { normalizeTaskType } from "@/lib/azm/task-type";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const profile = await getOrCreateProfile(req.headers.get("x-azm-profile"));
    const body = await req.json();
    const goal = String(body.goal ?? "").trim();
    const task = String(body.task ?? "").trim();
    const expectedOutcome = String(body.expectedOutcome ?? "").trim();
    const technique = ["pomodoro", "5217", "custom"].includes(body.technique) ? body.technique : "pomodoro";
    const workMinutes = Math.max(5, Math.min(180, Number(body.workMinutes ?? 25)));
    const breakMinutes = Math.max(3, Math.min(30, Number(body.breakMinutes ?? 5)));
    const personality = ["strict", "friend", "philosopher"].includes(body.personality)
      ? body.personality
      : "strict";
    const allowedSites = Array.isArray(body.allowedSites) ? body.allowedSites : [];

    if (!goal || !task) {
      return NextResponse.json({ error: "goal and task are required" }, { status: 400 });
    }

    const taskId = typeof body.taskId === "string" ? body.taskId.slice(0, 64) : null;
    const session = await db.$transaction(async (tx) => {
      const linkedTask = taskId ? await tx.task.findFirst({ where: { id: taskId, goal: { profileId: profile.id } }, select: { id: true, status: true } }) : null;
      if (taskId && !linkedTask) throw new Error("TASK_NOT_OWNED");
      const created = await tx.studySession.create({
      data: {
        profileId: profile.id,
        taskId: linkedTask?.id ?? null,
        goal,
        task,
        expectedOutcome,
        taskType: normalizeTaskType(body.taskType, goal, task, expectedOutcome),
        lang: body.lang === "en" ? "en" : body.lang === "ar" ? "ar" : profile.lang,
        technique,
        workMinutes,
        breakMinutes,
        personality,
        level: normalizeLevel(profile.interventionLevel),
        allowedSites: JSON.stringify(allowedSites),
      },
      });
      if (linkedTask && linkedTask.status === "pending") {
        await tx.task.update({ where: { id: linkedTask.id }, data: { status: "in_progress" } });
      }
      return created;
    });

    return NextResponse.json({ id: session.id, startedAt: session.startedAt, level: session.level });
  } catch (error) {
    if (error instanceof Error && error.message === "TASK_NOT_OWNED") return NextResponse.json({ error: "task_not_found" }, { status: 404 });
    console.error("[api/sessions] create failed:", error);
    return NextResponse.json({ error: "failed to create session" }, { status: 500 });
  }
}
