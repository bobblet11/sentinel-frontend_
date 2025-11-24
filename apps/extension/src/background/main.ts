chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    console.log("✅ Background received message:", msg);
  
    if (msg.type === "ANALYZE_PAGE") {
      (async () => {
        try {
          console.log("🚀 Posting to backend...", msg.payload);
  
          const r = await fetch("http://127.0.0.1:8000/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(msg.payload),
          });
  
          const data = await r.json();
          console.log("🎯 Backend response:", data);
  
          sendResponse({ ok: true, data });
        } catch (e: any) {
          console.error("❌ Backend error:", e);
          sendResponse({ ok: false, error: e?.message ?? "unknown error" });
        }
      })();
  
      return true;
    }
  });
  