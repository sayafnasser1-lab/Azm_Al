import { NextRequest } from "next/server";
import { getInternalBaseUrl, handleOptions, jsonError, jsonOk } from "../../_utils";

export const OPTIONS = handleOptions;

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { session } = await req.json();

    await fetch(`${getInternalBaseUrl()}/api/sessions/${encodeURIComponent(id)}/sync`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(session || {}),
    }).catch(() => {});

    return jsonOk(session);
  } catch (err: any) {
    return jsonError(err?.message || "تعذر مزامنة الجلسة", 500);
  }
}