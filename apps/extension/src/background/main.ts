// Make the side panel open when the user clicks the extension icon
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "ANALYZE_PAGE") {
    // Handle async operation
    (async () => {
      try {
        // Transform payload to match backend expected format
        const { article_url, article_title, article_html, article_text, news_outlet, article_summary } = msg.payload;
        const backendPayload: any = {
          article_url,
        };
        
        // Add optional fields only if they have meaningful values
        if (article_html) backendPayload.article_html = article_html;
        if (article_text) backendPayload.article_text = article_text;
        if (article_title) backendPayload.article_title = article_title;
        if (article_summary) backendPayload.article_summary = article_summary;
        if (news_outlet) backendPayload.news_outlet = news_outlet;

        console.log("📤 Sending request to backend API:", backendPayload);

        // Step 1: Submit the job to the API gateway
        const r = await fetch("http://localhost:8001/api/v1/jobs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(backendPayload),
          });
        
        if (!r.ok) {
          throw new Error(`HTTP error! status: ${r.status}`);
        }
        
        const jobResponse = await r.json();
        
        console.log("📥 Response from backend:", jobResponse);
        
        if (!jobResponse.id) {
          throw new Error("No id received from backend");
        }

        // Return immediately with job ID
        const jobId = jobResponse.id;
        console.log("✅ Job submitted successfully with ID:", jobId);
        
        // Send response before starting background polling
        sendResponse({ ok: true, data: jobResponse, jobId, extractedTitle: article_title, extractedUrl: article_url });
        
        // Step 2: Poll for job completion in the background (after response is sent)
        setTimeout(() => {
          const pollForCompletion = async () => {
            let attempts = 0;
            const maxAttempts = 120; // 10 minutes max (120 * 5s)

            while (attempts < maxAttempts) {
              await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
              
              try {
                const statusResponse = await fetch(
                  `http://localhost:8001/api/v1/jobs/${jobId}`,
                  { method: "GET" }
                );
                const statusData = await statusResponse.json();
                
                console.log(`📊 Job status check (attempt ${attempts + 1}):`, statusData);
                
                if (statusData.status === "COMPLETED") {
                  console.log("✅ Job completed:", statusData);
                  break;
                } else if (statusData.status === "FAILED") {
                  console.error("❌ Job failed:", statusData);
                  break;
                }
              } catch (pollError) {
                console.error("Polling error:", pollError);
              }
              
              attempts++;
            }
            
            if (attempts >= maxAttempts) {
              console.warn("⏱️ Job polling timed out after 10 minutes");
            }
          };
          
          pollForCompletion().catch(e => console.error("Background polling error:", e));
        }, 0);
        
      } catch (e: any) {
        console.error("❌ Error:", e?.message ?? "Failed to fetch");
        sendResponse({ ok: false, error: e?.message ?? "Failed to fetch" });
      }
    })();

    return true; // Keep channel open for async response
  }
});
  
