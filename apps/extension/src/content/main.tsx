console.log("✅ Sentinel content script loaded on:", location.href);

function extractPageContent() {
  const article_title =
    document.querySelector("h1")?.textContent?.trim() ??
    document.title ??
    "";

  // const article_text = document.body?.innerText?.trim() ?? "";
  const article_url = location.href;
  
  // // Extract full HTML
  // const article_html = document.documentElement.outerHTML;
  
  // // Try to extract news outlet from meta tags or domain
  const news_outlet = 
    document.querySelector('meta[property="og:site_name"]')?.getAttribute("content") ??
    document.querySelector('meta[name="application-name"]')?.getAttribute("content") ??
    document.querySelector('meta[name="publisher"]')?.getAttribute("content") ??
    new URL(article_url).hostname;
  
  // // Try to extract summary/description from meta tags
  // const article_summary = 
  //   document.querySelector('meta[property="og:description"]')?.getAttribute("content") ??
  //   document.querySelector('meta[name="description"]')?.getAttribute("content") ??
  //   "";
  
  return { 
    article_title, 
    // article_text, 
    article_url,
    // article_html,
    news_outlet
    // article_summary
  };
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
      .then((result) => {
        sendResponse(result);
      })
      .catch((e) => {
        sendResponse({ ok: false, error: String(e) });
      });
    return true; 
  }
});

