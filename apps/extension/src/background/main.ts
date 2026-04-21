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
        const {
          article_url,
          article_title,
          article_html,
          article_text,
          news_outlet,
          article_summary,
          author,
          published_date,
        } = msg.payload;
        const backendPayload: any = {
          article_url,
        };
        
        // Add optional fields only if they have meaningful values
        if (article_html) backendPayload.article_html = article_html;
        if (article_text) backendPayload.article_text = article_text;
        if (article_title) backendPayload.article_title = article_title;
        if (article_summary) backendPayload.article_summary = article_summary;
        if (news_outlet) backendPayload.news_outlet = news_outlet;
        if (author) backendPayload.author = author;
        if (published_date) backendPayload.published_date = published_date;

        console.log("📤 Sending request to backend API:", backendPayload);

        // Step 1: Submit the job to the API gateway
        // const r = await fetch("http://localhost:8001/api/v1/jobs", {
        //     method: "POST",
        //     headers: { "Content-Type": "application/json" },
        //     body: JSON.stringify(backendPayload),
        //   });
        const API_BASE = "https://sentinel-api.sentinel-fyp.com";

        const r = await fetch(`${API_BASE}/api/v1/jobs`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(backendPayload),
        });
        
        if (!r.ok) {
          throw new Error(`HTTP error! status: ${r.status}`);
        }
        
        const jobResponse = await r.json();
        
        console.log("📥 Response from backend:", jobResponse);
        
        if (!jobResponse.uid) {
          throw new Error("No UUID received from backend");
        }

        // Return immediately with job UUID
        const jobUid = jobResponse.uid;
        console.log("✅ Job submitted successfully with UUID:", jobUid);
        
        // Send response immediately with job UUID
        sendResponse({
          ok: true,
          data: jobResponse,
          jobUid,
          extractedTitle: article_title,
          extractedUrl: article_url,
          extractedAuthor: author,
          extractedPublishedDate: published_date,
        });
        
        // Step 2: Poll for job completion in the background (after response is sent)
        const pollForCompletion = async () => {
          let attempts = 0;
          const maxAttempts = 120; // 10 minutes max (120 * 5s)

          while (attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
            attempts++;
            
            try {
              const statusResponse = await fetch(
                `${API_BASE}/api/v1/jobs/${jobUid}/result?timeout=30`,
                { method: "GET" }
              );
              
              if (!statusResponse.ok) {
                console.warn(`HTTP error on attempt ${attempts}: ${statusResponse.status}`);
                continue;
              }
              
              const statusData = await statusResponse.json();
              
              console.log(`📊 Job status check (attempt ${attempts}/${maxAttempts}):`, statusData);
              console.log(`   - statusData.ok: ${statusData.ok}, statusData.status: ${statusData.status}`);
              
              // Check if result is available ("complete" is new API shape, "completed" is legacy)
              if (statusData.ok === true && (statusData.status === "completed" || statusData.status === "complete")) {
                console.log("✅ MATCH: Job completed on attempt", attempts);
                console.log("✅ Job data:", statusData.data);
                
                // Store results in chrome storage (if available)
                if (chrome?.storage?.local) {
                  try {
                    await chrome.storage.local.set({
                      [`job_${jobUid}`]: {
                        status: "completed",
                        data: statusData.data,
                        timestamp: Date.now()
                      }
                    });
                    console.log("💾 Results stored in chrome.storage.local");
                  } catch (storageError) {
                    console.warn("⚠️ Could not store in chrome.storage:", storageError);
                  }
                }
                
                // Notify all tabs/popups that results are ready
                chrome.runtime.sendMessage({
                  type: "JOB_COMPLETED",
                  jobUid,
                  data: statusData.data
                }).catch(() => {
                  // Ignore errors if no listeners
                });
                
                console.log("🛑 BREAKING - Polling stopped - job completed");
                break;
              } else if (statusData.status === "failed") {
                console.error("❌ Job failed on attempt", attempts, ":", statusData);
                
                // Store error in chrome storage (if available)
                if (chrome?.storage?.local) {
                  try {
                    await chrome.storage.local.set({
                      [`job_${jobUid}`]: {
                        status: "failed",
                        error: statusData.error || "Job failed",
                        timestamp: Date.now()
                      }
                    });
                  } catch (storageError) {
                    console.warn("⚠️ Could not store in chrome.storage:", storageError);
                  }
                }
                
                console.log("🛑 BREAKING - Polling stopped - job failed");
                break;
              } else {
                console.log(`⏳ Job still pending (status: ${statusData.status}), will check again in 5 seconds...`);
              }
            } catch (pollError) {
              console.error("Polling error:", pollError);
            }
          }
          
          if (attempts >= maxAttempts) {
            console.warn("⏱️ Job polling timed out after 10 minutes");
            
            // Store timeout error (if storage available)
            if (chrome?.storage?.local) {
              try {
                await chrome.storage.local.set({
                  [`job_${jobUid}`]: {
                    status: "timeout",
                    error: "Job polling timed out after 10 minutes",
                    timestamp: Date.now()
                  }
                });
              } catch (storageError) {
                console.warn("⚠️ Could not store timeout error in chrome.storage:", storageError);
              }
            }
          }
        };
        
        // Start polling without awaiting (runs in background)
        pollForCompletion().catch(e => console.error("Background polling error:", e));
        
      } catch (e: any) {
        console.error("❌ Error:", e?.message ?? "Failed to fetch");
        sendResponse({ ok: false, error: e?.message ?? "Failed to fetch" });
      }
    })();

    return true; // Keep channel open for async response
  }
});
  
