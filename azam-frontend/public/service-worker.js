const DISTRACTING_DOMAINS = [
  "youtube.com",
  "facebook.com",
  "instagram.com",
  "tiktok.com",
  "twitter.com",
  "x.com",
  "reddit.com",
  "netflix.com",
  "twitch.tv",
  "snapchat.com"
];

// فتح اللوحة الجانبية عند الضغط على أيقونة الإضافة
chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: true }).catch(() => {});

function isDistractingUrl(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    return DISTRACTING_DOMAINS.some((d) => host === d || host.endsWith("." + d));
  } catch {
    return false;
  }
}

async function isTemporarilyAllowed(url) {
  const host = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  const data = await chrome.storage.local.get(["azm_temp_passes"]);
  const passes = data.azm_temp_passes || {};
  const expiresAt = passes[host];
  return Boolean(expiresAt && Date.now() < expiresAt);
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  const url = changeInfo.url || tab.url;
  if (!url || !url.startsWith("http")) return;
  if (url.includes("intercept.html")) return;

  if (!isDistractingUrl(url)) return;
  if (await isTemporarilyAllowed(url)) return;

  const interceptUrl = chrome.runtime.getURL(
    `intercept.html?url=${encodeURIComponent(url)}`
  );
  chrome.tabs.update(tabId, { url: interceptUrl });
});