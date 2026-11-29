import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getOrCreateProfile } from "@/lib/azm/server/profile";

export const runtime = "nodejs";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const profile = await getOrCreateProfile(req.headers.get("x-azm-profile"));
    const { id } = await context.params;
    const body = await req.json() as Record<string, unknown>;
    if (!["pending", "in_progress", "completed"].includes(String(body.status))) {
      return NextResponse.json({ error: "invalid_task_status" }, { status: 400 });
    }
    const owned = await db.task.findFirst({ where: { id, goal: { profileId: profile.id } }, select: { id: true } });
    if (!owned) return NextResponse.json({ error: "task_not_found" }, { status: 404 });
    const task = await db.task.update({ where: { id }, data: { status: body.status as string } });
    return NextResponse.json({ task });
  } catch (error) {
    console.error("[api/tasks/:id] update failed:", error);
    return NextResponse.json({ error: "task_update_failed" }, { status: 500 });
  }
}
