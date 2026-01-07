console.log("✅ Sentinel content script loaded on:", location.href);

function extractPageContent() {
  const title =
    document.querySelector("h1")?.textContent?.trim() ??
    document.title ??
    "";

  const text = document.body?.innerText?.trim() ?? "";
  const url = location.href;
  return { title, text, url };
}

async function sendToBackendViaBackground() {
  const payload = extractPageContent();
  console.log("📤 Sending payload to background:", payload);

  const res = await chrome.runtime.sendMessage({
    type: "ANALYZE_PAGE",
    payload,
  });

  console.log("📥 Got response back from background:", res);
  return res;
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "PING") {
    // Simple health check to see if content script is loaded
    sendResponse({ ok: true });
    return true;
  }
  
  if (msg.type === "TRIGGER_ANALYZE") {
    console.log("🔥 TRIGGER_ANALYZE received in content script");
    sendToBackendViaBackground()
      .then(sendResponse)
      .catch((e) => sendResponse({ ok: false, error: String(e) }));
    return true; 
  }
});

