import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getOrCreateProfile } from "@/lib/azm/server/profile";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const profile = await getOrCreateProfile(req.headers.get("x-azm-profile"));
    const url = new URL(req.url);
    const sessionId = url.searchParams.get("sessionId")?.slice(0, 64);
    const decisions = await db.websiteDecision.findMany({
      where: { profileId: profile.id, ...(sessionId ? { sessionId } : {}) },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, url: true, domain: true, decision: true, classification: true, confidence: true, reason: true, evidenceJson: true, source: true, createdAt: true },
    });
    return NextResponse.json({ decisions: decisions.map((item) => {
      let raw: unknown = null;
      try { raw = JSON.parse(item.evidenceJson); } catch { /* malformed legacy value */ }
      const evidence = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
      const evidenceAr = Array.isArray(evidence.ar) ? evidence.ar.filter((v): v is string => typeof v === "string").slice(0, 8) : [];
      const evidenceEn = Array.isArray(evidence.en) ? evidence.en.filter((v): v is string => typeof v === "string").slice(0, 8) : [];
      return { ...item, evidenceAr, evidenceEn, evidenceJson: undefined };
    }) });
  } catch (error) {
    console.error("[api/website-decisions] failed:", error);
    return NextResponse.json({ error: "website_decisions_load_failed" }, { status: 500 });
  }
}
