import { NextRequest } from "next/server";
import { getInternalBaseUrl, handleOptions, jsonError, jsonOk } from "../../../_utils";

export const OPTIONS = handleOptions;

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { accomplishments } = await req.json();

    const res = await fetch(`${getInternalBaseUrl()}/api/sessions/${encodeURIComponent(id)}/end`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ accomplishments }),
    });
    const data = await res.json().catch(() => ({}));

    return jsonOk({
      sessionId: id,
      verdict: data?.verdict || "achieved",
      message: data?.message || data?.summary || "أحسنت! تم إنهاء الجلسة بنجاح.",
      focusedMinutes: data?.focusedMinutes ?? 25,
      completedTasks: data?.completedTasks ?? 1,
      totalTasks: data?.totalTasks ?? 1,
    });
  } catch (err: any) {
    return jsonError(err?.message || "تعذر إنهاء الجلسة", 500);
  }
}