import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getOrCreateProfile } from "@/lib/azm/server/profile";

export const runtime = "nodejs";

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const profile = await getOrCreateProfile(req.headers.get("x-azm-profile"));
    const { id } = await context.params;
    const result = await db.aiProposedAction.updateMany({ where: { id, profileId: profile.id, status: "pending" }, data: { status: "cancelled" } });
    if (!result.count) return NextResponse.json({ error: "proposal_not_pending_or_not_found" }, { status: 404 });
    return NextResponse.json({ status: "cancelled" });
  } catch (error) {
    console.error("[api/ai/plans/:id] cancel failed:", error);
    return NextResponse.json({ error: "proposal_cancel_failed" }, { status: 500 });
  }
}
