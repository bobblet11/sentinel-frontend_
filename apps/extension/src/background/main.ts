// Make the side panel open when the user clicks the extension icon
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "ANALYZE_PAGE") {
    (async () => {
      try {
        // Transform payload to match backend expected format
        const { url, text, title } = msg.payload;
        const backendPayload = {
          url,
          content: text || title || "",
        };

        const r = await fetch("http://127.0.0.1:8000/analysis/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(backendPayload),
          });
        const data = await r.json();
        sendResponse({ ok: true, data });
      } catch (e: any) {
        sendResponse({ ok: false, error: e?.message ?? "Failed to fetch" });
      }
    })();

    return true; // ✅ IMPORTANT
  }
});
  
