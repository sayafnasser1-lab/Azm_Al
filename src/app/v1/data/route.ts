import { getInternalBaseUrl, handleOptions, jsonError, jsonOk } from "../_utils";

export const OPTIONS = handleOptions;

export async function DELETE() {
  try {
    await fetch(`${getInternalBaseUrl()}/api/reset`, { method: "POST" });
    return jsonOk({ ok: true });
  } catch (err: any) {
    return jsonError(err?.message || "تعذر مسح البيانات", 500);
  }
}