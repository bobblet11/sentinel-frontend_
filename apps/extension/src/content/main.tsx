console.log("✅ Sentinel content script loaded on:", location.href);

function extractStructuredMetadata() {
  const scripts = Array.from(
    document.querySelectorAll('script[type="application/ld+json"]'),
  );

  const getAuthorName = (author: unknown): string => {
    if (typeof author === "string") return author.trim();

    if (Array.isArray(author)) {
      return author
        .map((entry) => getAuthorName(entry))
        .filter(Boolean)
        .join(", ");
    }

    if (author && typeof author === "object" && "name" in author) {
      const name = (author as { name?: unknown }).name;
      return typeof name === "string" ? name.trim() : "";
    }

    return "";
  };

  let structuredAuthor = "";
  let structuredPublishedDate = "";

  for (const script of scripts) {
    const raw = script.textContent?.trim();
    if (!raw) continue;

    try {
      const parsed = JSON.parse(raw) as unknown;
      const nodes = Array.isArray(parsed)
        ? parsed
        : parsed &&
            typeof parsed === "object" &&
            Array.isArray((parsed as { [key: string]: unknown })["@graph"])
          ? ((parsed as { [key: string]: unknown })["@graph"] as unknown[])
          : [parsed];

      for (const node of nodes) {
        if (!node || typeof node !== "object") continue;

        const record = node as { [key: string]: unknown };

        if (!structuredAuthor && record.author) {
          structuredAuthor = getAuthorName(record.author);
        }

        if (!structuredPublishedDate) {
          const candidate = record.datePublished ?? record.datePublish;
          if (typeof candidate === "string" && candidate.trim()) {
            structuredPublishedDate = candidate.trim();
          }
        }

        if (structuredAuthor && structuredPublishedDate) break;
      }
    } catch {
      // Ignore malformed JSON-LD blocks
    }

    if (structuredAuthor && structuredPublishedDate) break;
  }

  return { structuredAuthor, structuredPublishedDate };
}

function extractPageContent() {
  const article_title =
    document.querySelector("h1")?.textContent?.trim() ??
    document.title ??
    "";

  // const article_text = document.body?.innerText?.trim() ?? "";
  const article_text = 
    (document.querySelector("article") as HTMLElement)?.innerText?.trim() ??
    (document.querySelector('[role="main"]') as HTMLElement)?.innerText?.trim() ??
    (document.querySelector(".post-content, .article-body, .entry-content") as HTMLElement)?.innerText?.trim() ??
    document.body?.innerText?.trim() ??
    "";
  const article_url = location.href;
  const { structuredAuthor, structuredPublishedDate } =
    extractStructuredMetadata();
  
  // // Extract full HTML
  const article_html = document.documentElement.outerHTML;
  
  // // Try to extract news outlet from meta tags or domain
  const news_outlet = 
    document.querySelector('meta[property="og:site_name"]')?.getAttribute("content") ??
    document.querySelector('meta[name="application-name"]')?.getAttribute("content") ??
    document.querySelector('meta[name="publisher"]')?.getAttribute("content") ??
    new URL(article_url).hostname;

  const author =
    document.querySelector('meta[name="author"]')?.getAttribute("content") ??
    document.querySelector('meta[property="article:author"]')?.getAttribute("content") ??
    structuredAuthor ??
    document.querySelector('[rel="author"]')?.textContent?.trim() ??
    document.querySelector('.author, .byline, [class*="author"]')?.textContent?.trim() ??
    "";

  const published_date =
    document.querySelector('meta[property="article:published_time"]')?.getAttribute("content") ??
    document
      .querySelector('meta[name="cXenseParse:publishtime"]')
      ?.getAttribute("content") ??
    document.querySelector('meta[name="pubdate"]')?.getAttribute("content") ??
    document.querySelector('meta[name="publish-date"]')?.getAttribute("content") ??
    document.querySelector('meta[name="date"]')?.getAttribute("content") ??
    document.querySelector('meta[itemprop="datePublished"]')?.getAttribute("content") ??
    document.querySelector('[itemprop="datePublished"]')?.getAttribute("datetime") ??
    document.querySelector("time[datetime]")?.getAttribute("datetime") ??
    structuredPublishedDate ??
    document.querySelector('meta[property="og:updated_time"]')?.getAttribute("content") ??
    "";
  
  return { 
    article_title, 
    article_text, 
    article_url,
    article_html,
    news_outlet,
    author,
    published_date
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

