

// export function Popup() {
//   return (
//     <div style={{ padding: 16, width: 320 }}>
//       <h1>Sentinel</h1>
//       <p>Analyse this article and see trust score, bias, and related coverage.</p>
//       <button>Analyse current page</button>
//     </div>
//   );
// }

// src/popup/Popup.tsx
import { useEffect, useState } from "react";

type Page = "analysis" | "related" | "settings";

export function Popup() {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState<Page>("analysis");
  

  useEffect(() => {
    async function fetchCurrentTabUrl() {
      try {
        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });

        setUrl(tab.url ?? null);
      } catch (err) {
        console.error("Failed to get current tab:", err);
        setUrl(null);
      } finally {
        setLoading(false);
      }
    }

    fetchCurrentTabUrl();
  }, []);

  return (
    <div
      style={{
        width: 360,
        minHeight: 400,
        padding: 16,
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* Header */}
      <header
        style={{
          marginBottom: 12,
          borderBottom: "1px solid #eee",
          paddingBottom: 8,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 18 }}>Sentinel</h1>
        <p style={{ margin: "4px 0 0", fontSize: 12, color: "#666" }}>
          Real-time article analysis
        </p>
      </header>

      {/* Current URL section */}
      {/* <section
        style={{
          marginBottom: 12,
          padding: 8,
          background: "#f7f7f7",
          borderRadius: 8,
          fontSize: 12,
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: 4 }}>Current page</div>
        {loading && <div>Detecting current tab…</div>}
        {!loading && url && (
          <div
            style={{
              wordBreak: "break-all",
              maxHeight: 60,
              overflowY: "auto",
            }}
          >
            {url}
          </div>
        )}
        {!loading && !url && (
          <div style={{ color: "#999" }}>No active tab URL available.</div>
        )}
      </section> */}
      <button onClick={analyzeCurrentTab}
       style={{
        margin: 8
       }
       }>Analyze current page</button>

      {/* Nav between “pages” inside popup */}
      <nav
        style={{
          display: "flex",
          gap: 8,
          marginBottom: 12,
        }}
      >
        <TabButton label="Analysis" active={page === "analysis"} onClick={() => setPage("analysis")} />
        <TabButton label="Related" active={page === "related"} onClick={() => setPage("related")} />
        <TabButton label="Settings" active={page === "settings"} onClick={() => setPage("settings")} />
      </nav>

      {/* Main content area (pages) */}
      <main
        style={{
          borderRadius: 8,
          border: "1px solid #eee",
          padding: 12,
          fontSize: 13,
          maxHeight: 220,
          overflowY: "auto",
        }}
      >
        {page === "analysis" && <AnalysisPage url={url} />}
        {page === "related" && <RelatedPage url={url} />}
        {page === "settings" && <SettingsPage />}
      </main>
    </div>
  );
}

/* --- Small UI helpers / sections --- */

function TabButton(props: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={props.onClick}
      style={{
        flex: 1,
        padding: "6px 8px",
        borderRadius: 999,
        border: props.active ? "1px solid #111" : "1px solid #ccc",
        background: props.active ? "#111" : "#fff",
        color: props.active ? "#fff" : "#333",
        fontSize: 12,
        cursor: "pointer",
      }}
    >
      {props.label}
    </button>
  );
}
function SectionCard(props: { title: string; children: React.ReactNode }) {
  return (
    <section
      style={{
        border: "1px solid #eee",
        borderRadius: 10,
        padding: 10,
        marginBottom: 10,
        background: "#fff",
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
        {props.title}
      </div>
      <div style={{ fontSize: 12, color: "#333" }}>{props.children}</div>
    </section>
  );
}

async function analyzeCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  console.log("👆 Popup sending TRIGGER_ANALYZE to tab", tab.id);

  const res = await chrome.tabs.sendMessage(tab.id, {
    type: "TRIGGER_ANALYZE",
  });

  console.log("✅ Popup got back:", res);
}


// function AnalysisPage({ url }: { url: string | null }) {
//   return (
//     <div>
//       <h2 style={{ fontSize: 14, marginTop: 0 }}>Analysis</h2>
//       <p style={{ marginTop: 0 }}>
//         This is where you’ll show the high-level analysis of the current article.
//       </p>
//       <ul style={{ paddingLeft: 18 }}>
//         <li>Trust score</li>
//         <li>Outlet & author</li>
//         <li>Quick bias indicator</li>
//       </ul>
//       <p style={{ fontSize: 11, color: "#999" }}>
//         Current URL: {url ? url.slice(0, 60) + (url.length > 60 ? "..." : "") : "N/A"}
//       </p>
//     </div>
  

//   );
// }
function AnalysisPage({ url }: { url: string | null }) {
  // Later: replace these with real backend results
  const mockTrustScore = 72;
  const mockLean = "Center-left";
  const mockBias = "Low–Medium";

  const mockClaims = [
    "Claim 1: ...",
    "Claim 2: ...",
    "Claim 3: ...",
  ];

  return (
    <div>
      <SectionCard title="Overview">
        <div style={{ color: "#666", wordBreak: "break-all" }}>
          {url ?? "No URL detected"}
        </div>
        <div style={{ marginTop: 6 }}>
          Status: <span style={{ color: "#666" }}>Ready to analyze</span>
        </div>
      </SectionCard>

      <SectionCard title="Trust score">
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <div style={{ fontSize: 22, fontWeight: 800 }}>{mockTrustScore}</div>
          <div style={{ color: "#666" }}>/ 100</div>
        </div>
        <div style={{ marginTop: 6, color: "#666" }}>
          Based on sourcing, consistency, and cross-outlet support.
        </div>
      </SectionCard>

      <SectionCard title="Key claims">
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {mockClaims.map((c) => (
            <li key={c} style={{ marginBottom: 6 }}>
              {c}
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard title="Political lean">
        <div>
          <span style={{ fontWeight: 700 }}>{mockLean}</span>
        </div>
        <div style={{ marginTop: 6, color: "#666" }}>
          Explanation: detected framing + topic selection signals.
        </div>
      </SectionCard>

      <SectionCard title="Bias indicator">
        <div>
          <span style={{ fontWeight: 700 }}>{mockBias}</span>
        </div>
        <div style={{ marginTop: 6, color: "#666" }}>
          Notes: loaded language, missing counterpoints, certainty cues.
        </div>
      </SectionCard>
    </div>
  );
}

function RelatedPage({ url }: { url: string | null }) {
  return (
    <div>
      <h2 style={{ fontSize: 14, marginTop: 0 }}>Related Articles</h2>
      <p style={{ marginTop: 0 }}>
        Here you’ll list key claims extracted from:
      </p>
      <code
        style={{
          display: "block",
          fontSize: 11,
          background: "#f4f4f4",
          padding: 6,
          borderRadius: 4,
          wordBreak: "break-all",
        }}
      >
        {url ?? "No URL yet"}
      </code>
      <p style={{ fontSize: 12, marginTop: 8 }}>
        Each claim can have:
      </p>
      <ul style={{ paddingLeft: 18 }}>
        <li>Verdict (true / mixed / false / unverified)</li>
        <li>Confidence score</li>
        <li>Evidence links</li>
      </ul>
    </div>
  );
}

function SettingsPage() {
  return (
    <div>
      <h2 style={{ fontSize: 14, marginTop: 0 }}>Settings</h2>
      <p style={{ marginTop: 0 }}>
        Example settings you might add:
      </p>
      <ul style={{ paddingLeft: 18 }}>
        <li>Enable / disable auto-analysis on load</li>
        <li>Preferred political spectrum visualization</li>
        <li>Data sharing & privacy controls</li>
      </ul>
    </div>
  );
}
