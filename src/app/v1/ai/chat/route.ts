import { NextRequest } from "next/server";
import { getInternalBaseUrl, handleOptions, jsonError, jsonOk } from "../../_utils";

export const OPTIONS = handleOptions;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawMessages = Array.isArray(body.messages) ? body.messages : [];
    const conversationId = body.conversationId || crypto.randomUUID();

    // تحويل صيغة رسائل الواجهة (text / agent) إلى الصيغة التي يفهمها الباك إند (content / assistant)
    const formattedMessages = rawMessages
      .filter((m: any) => typeof (m?.text ?? m?.content) === "string" && (m?.text ?? m?.content).trim().length > 0)
      .slice(-12)
      .map((m: any) => ({
        role: m.role === "user" ? "user" : "azm",
        text: String(m.text ?? m.content).trim().slice(0, 400),
      }));

    const lastUserMsg =
      [...formattedMessages].reverse().find((m: { role: string }) => m.role === "user")?.text || "";
    if (!lastUserMsg) return jsonError("رسالة المستخدم غير موجودة في المحادثة", 400);

    const res = await fetch(`${getInternalBaseUrl()}/api/ai/chat`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(req.headers.get("x-azm-profile") ? { "x-azm-profile": req.headers.get("x-azm-profile")! } : {}),
      },
      body: JSON.stringify({
        lines: formattedMessages,
        lang: body.lang === "en" ? "en" : "ar",
        conversationId,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = typeof data?.error === "string" ? data.error : data?.error?.message || "فشل الاتصال بالذكاء الاصطناعي";
      return jsonError(errMsg, res.status);
    }

    const replyText =
      data?.reply || data?.message?.content || data?.message?.text || data?.text || data?.content || "";

    if (typeof replyText !== "string" || !replyText.trim()) return jsonError("لم يُرجع الذكاء الاصطناعي ردًا صالحًا", 502);
    return jsonOk({
      conversationId,
      message: {
        id: crypto.randomUUID(),
        role: "agent",
        text: replyText,
        createdAt: new Date().toISOString(),
        ...(data?.plan ? { plan: data.plan } : {}),
      },
    });
  } catch (err: any) {
    return jsonError(err?.message || "حدث خطأ أثناء معالجة المحادثة", 500);
  }
}