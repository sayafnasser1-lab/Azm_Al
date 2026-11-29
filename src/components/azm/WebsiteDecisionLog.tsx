"use client";

import { useCallback, useEffect, useState } from "react";
import { apiGetWebsiteDecisions, type WebsiteDecisionDTO } from "@/lib/azm/api";
import { useAzm } from "@/lib/azm/store";
import { Activity, CheckCircle2, RefreshCw, ShieldAlert } from "lucide-react";

export function WebsiteDecisionLog() {
  const lang = useAzm((s) => s.lang);
  const ar = lang === "ar";
  const [items, setItems] = useState<WebsiteDecisionDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setItems((await apiGetWebsiteDecisions()).decisions); }
    catch { setError(ar ? "تعذر تحميل سجل قرارات المواقع." : "Could not load website decision history."); }
    finally { setLoading(false); }
  }, [ar]);
  useEffect(() => { void load(); }, [load]);

  return (
    <section className="flex flex-col gap-3 rounded-[18px] border border-[#A79BC8]/16 bg-[#130C22] p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity size={19} className="text-[#A78BFA]" />
          <h2 className="text-[17px] font-bold text-[#F4F0FC]">{ar ? "سجل قرارات المواقع" : "Website decision history"}</h2>
        </div>
        <button type="button" onClick={() => void load()} disabled={loading} className="rounded-lg border border-[#A79BC8]/20 p-2 text-[#A79BC8] disabled:opacity-50" aria-label={ar ? "تحديث" : "Refresh"}><RefreshCw size={15} className={loading ? "animate-spin" : ""} /></button>
      </div>
      {error && <p className="text-xs text-[#FDA4AF]">{error}</p>}
      {items.length === 0 && !loading ? <p className="text-sm text-[#A79BC8]">{ar ? "لا توجد قرارات مسجلة بعد." : "No website decisions recorded yet."}</p> : (
        <div className="flex max-h-[360px] flex-col gap-2 overflow-y-auto">
          {items.map((item) => (
            <div key={item.id} className="flex flex-col gap-1 rounded-lg border border-[#A79BC8]/12 bg-[#0D0818] p-3">
              <div className="flex items-center gap-2">
                {item.decision === "allow" ? <CheckCircle2 size={15} className="text-[#34D399]" /> : <ShieldAlert size={15} className="text-[#FBBF24]" />}
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[#F4F0FC]">{item.domain}</span>
                <span className={`text-[10px] font-bold ${item.decision === "allow" ? "text-[#34D399]" : "text-[#FBBF24]"}`}>{item.decision === "allow" ? (ar ? "سماح" : "ALLOWED") : (ar ? "حجب / تحقق" : "CHALLENGED")}</span>
              </div>
              <p className="text-xs leading-relaxed text-[#A79BC8]">{item.reason || (ar ? "لا يوجد تفسير مسجل." : "No explanation recorded.")}</p>
              {(ar ? item.evidenceAr : item.evidenceEn)?.length > 0 && <ul className="list-disc ps-5 text-[11px] text-[#8F82AA]">{(ar ? item.evidenceAr : item.evidenceEn).map((e, i) => <li key={i}>{e}</li>)}</ul>}
              <div className="flex flex-wrap gap-x-3 text-[10px] text-[#786A96]">
                <span>{ar ? "التصنيف" : "Class"}: {item.classification}</span>
                <span>{ar ? "الثقة" : "Confidence"}: {item.confidence == null ? "—" : `${Math.round(item.confidence * 100)}%`}</span>
                <span>{new Date(item.createdAt).toLocaleString(lang === "ar" ? "ar" : "en")}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
