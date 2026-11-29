import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getOrCreateProfile } from "@/lib/azm/server/profile";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const profile = await getOrCreateProfile(req.headers.get("x-azm-profile"));
    const goals = await db.goal.findMany({
      where: { profileId: profile.id },
      orderBy: { createdAt: "desc" },
      include: {
        milestones: { orderBy: { sortOrder: "asc" } },
        tasks: {
          orderBy: { createdAt: "asc" },
          include: {
            subtasks: { orderBy: { sortOrder: "asc" } },
            dependencies: { include: { dependsOn: { select: { id: true, title: true } } } },
          },
        },
      },
    });
    return NextResponse.json({ goals });
  } catch (error) {
    console.error("[api/goals] list failed:", error);
    return NextResponse.json({ error: "goals_load_failed" }, { status: 500 });
  }
}
