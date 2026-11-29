import { NextRequest } from "next/server";
import { getInternalBaseUrl, handleOptions, jsonError, jsonOk } from "../_utils";

export const OPTIONS = handleOptions;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    await fetch(`${getInternalBaseUrl()}/api/groups`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    return jsonOk({ ok: true });
  } catch (err: any) {
    return jsonError(err?.message || "تعذر إنشاء المجموعة", 500);
  }
}