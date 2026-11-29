import { NextRequest } from "next/server";
import { getInternalBaseUrl, handleOptions, jsonError, jsonOk } from "../../../_utils";

export const OPTIONS = handleOptions;

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { reason } = await req.json();

    const res = await fetch(`${getInternalBaseUrl()}/api/ai/break`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId: id, reason }),
    });
    const data = await res.json().catch(() => ({}));

    return jsonOk({
      granted: data?.granted ?? true,
      minutes: data?.minutes ?? 5,
      message: data?.message || "يمكنك أخذ استراحة قصيرة ثم العودة للتركيز.",
    });
  } catch (err: any) {
    return jsonError(err?.message || "تعذر معالجة طلب الاستراحة", 500);
  }
}