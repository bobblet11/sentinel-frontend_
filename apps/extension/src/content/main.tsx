// import React from "react";
// import ReactDOM from "react-dom/client";
// import { Widget } from "./Widget";

console.log("✅ Sentinel content script loaded on:", location.href);

// function injectWidget() {
//   const container = document.createElement("div");
//   container.id = "sentinel-widget-root";
//   container.style.position = "fixed";
//   container.style.top = "0";
//   container.style.right = "0";
//   container.style.zIndex = "999999";
//   document.body.appendChild(container);

//   // ReactDOM.createRoot(container).render(
//   //   <React.StrictMode>
//   //     <Widget />
//   //   </React.StrictMode>
//   // );
// }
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

// chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
//   if (msg.type === "TRIGGER_ANALYZE") {
//     console.log("🔥 TRIGGER_ANALYZE received in content script");
//     sendToBackendViaBackground()
//       .then((res) => sendResponse(res))
//       .catch((e) => sendResponse({ ok: false, error: String(e) }));

//     return true; // ✅ IMPORTANT
//   }
// })
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "TRIGGER_ANALYZE") {
    console.log("🔥 TRIGGER_ANALYZE received in content script");
    sendToBackendViaBackground()
      .then(sendResponse)
      .catch((e) => sendResponse({ ok: false, error: String(e) }));
    return true; // ✅ keep channel open
  }
});
// injectWidget();
