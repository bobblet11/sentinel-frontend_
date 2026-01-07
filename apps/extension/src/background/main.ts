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

        // Step 1: Submit the job
        const r = await fetch("http://127.0.0.1:8000/analysis/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(backendPayload),
          });
        const jobResponse = await r.json();
        
        if (!jobResponse.job_id) {
          throw new Error("No job_id received from backend");
        }

        // Step 2: Poll for job completion every 5 seconds
        const jobId = jobResponse.job_id;
        let data = null;
        let attempts = 0;
        const maxAttempts = 120; // 10 minutes max (120 * 5s)

        while (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
          
          const statusResponse = await fetch(
            `http://127.0.0.1:8000/analysis/jobs/${jobId}`,
            { method: "GET" }
          );
          const statusData = await statusResponse.json();
          
          if (statusData.status === "COMPLETED") {
            data = statusData.result || statusData;
            break;
          } else if (statusData.status === "FAILED") {
            throw new Error(statusData.error || "Job failed");
          }
          attempts++;
        }

        if (!data) {
          throw new Error("Job timed out after 10 minutes");
        }

        // Include extracted title and url from the page in the response
        sendResponse({ ok: true, data, extractedTitle: title, extractedUrl: url });
      } catch (e: any) {
        sendResponse({ ok: false, error: e?.message ?? "Failed to fetch" });
      }
    })();

    return true; // ✅ IMPORTANT
  }
});
  
