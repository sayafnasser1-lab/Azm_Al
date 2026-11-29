const API_BASE = "https://azm-ai.onrender.com";
const params = new URLSearchParams(location.search);
const targetUrl = params.get("url") || "";
document.getElementById("targetUrl").textContent = targetUrl;

document.getElementById("backBtn").addEventListener("click", () => {
  if (chrome?.tabs?.getCurrent) {
    chrome.tabs.getCurrent((tab) => {
      if (tab?.id) chrome.tabs.remove(tab.id);
      else window.close();
    });
  } else {
    window.close();
  }
});

document.getElementById("justifyBtn").addEventListener("click", async () => {
  const reason = document.getElementById("reason").value.trim();
  const statusMsg = document.getElementById("statusMsg");
  if (!reason) {
    statusMsg.textContent = "يرجى كتابة سبب واضح أولاً.";
    return;
  }
  statusMsg.textContent = "جارٍ تقييم تبريرك مع عزم...";
  try {
    const res = await fetch(`${API_BASE}/v1/sessions/active/navigation`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url: targetUrl, reason })
    });
    const data = await res.json();
    statusMsg.textContent = data.message || "تم التقييم.";

    if (data.decision === "allow") {
      const host = new URL(targetUrl).hostname.replace(/^www\./, "").toLowerCase();
      const stored = await chrome.storage.local.get(["azm_temp_passes"]);
      const passes = stored.azm_temp_passes || {};
      passes[host] = Date.now() + 5 * 60 * 1000;
      await chrome.storage.local.set({ azm_temp_passes: passes });
      setTimeout(() => { location.href = targetUrl; }, 1000);
    }
  } catch {
    statusMsg.textContent = "تعذر الاتصال بخادم عزم. تأكد من الإنترنت وحاول مجدداً.";
  }
});