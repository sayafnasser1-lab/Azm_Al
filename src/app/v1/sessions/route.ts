import { NextRequest } from "next/server";
import { getInternalBaseUrl, handleOptions, jsonError, jsonOk } from "../_utils";

export const OPTIONS = handleOptions;

export async function POST(req: NextRequest) {
  try {
    const { config } = await req.json();

    const res = await fetch(`${getInternalBaseUrl()}/api/sessions`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: config?.name || config?.goal || "جلسة دراسة",
        goal: config?.goal || "",
        task: config?.task || "",
        durationMinutes: config?.workMinutes || 25,
        breakMinutes: config?.breakMinutes || 5,
        resources: config?.resources || [],
      }),
    });

    const data = await res.json().catch(() => ({}));
    const id = data?.session?.id || data?.id || crypto.randomUUID();
    const workMinutes = Number(config?.workMinutes || 25);

    return jsonOk({
      id,
      config,
      status: "working",
      startedAt: new Date().toISOString(),
      secondsLeft: workMinutes * 60,
      focusedSeconds: 0,
      completedTasks: 0,
      totalTasks: 1,
      interventions: 0,
    });
  } catch (err: any) {
    return jsonError(err?.message || "تعذر إنشاء الجلسة", 500);
  }
}