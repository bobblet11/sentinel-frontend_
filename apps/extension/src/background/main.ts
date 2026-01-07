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
          content: text || "",
          title: title || "",
        };

        const r = await fetch("http://127.0.0.1:8000/analysis/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(backendPayload),
          });
        const data = await r.json();
        // Include extracted title and url from the page in the response
        sendResponse({ ok: true, data, extractedTitle: title, extractedUrl: url });
      } catch (e: any) {
        sendResponse({ ok: false, error: e?.message ?? "Failed to fetch" });
      }
    })();

    return true; // ✅ IMPORTANT
  }
});
  
