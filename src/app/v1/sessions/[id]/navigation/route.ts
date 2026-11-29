import { NextRequest } from "next/server";
import { getInternalBaseUrl, handleOptions, jsonError, jsonOk } from "../../../_utils";

export const OPTIONS = handleOptions;

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { url, reason } = await req.json();

    const res = await fetch(`${getInternalBaseUrl()}/api/agent/navigate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId: id, url, reason }),
    });
    const data = await res.json().catch(() => ({}));

    const isAllowed = data?.decision === "allow" || data?.allowed === true;
    return jsonOk({
      decision: isAllowed ? "allow" : "challenge",
      classification: data?.classification || (isAllowed ? "supportive" : "distracting"),
      message: data?.message || data?.reason || "هذا الموقع قد يشتت تركيزك عن هدف الجلسة.",
      confidence: data?.confidence ?? 0.85,
    });
  } catch (err: any) {
    return jsonError(err?.message || "تعذر تقييم الموقع", 500);
  }
}