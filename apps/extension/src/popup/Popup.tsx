// src/popup/Popup.tsx
import { useEffect, useState, useMemo } from "react";

type Page = "analysis" | "related" | "settings";

type AnalysisResponse = {
  article?: {
    title?: string;
    source?: string;
  };
  trustScore?: number;
  keyClaims?: KeyClaim[];
  biasAnalysis?: {
    overallBias?: string;
    biasScore?: number;
    confidence?: number;
    sentiment?: string;

    indicators?: {
      language?: string;
      sources?: string;
      framing?: string;
    };
  };

  relatedArticles?: Array<{
    id?: string;
    title?: string;
    source?: string;
    url?: string;
    excerpt?: string;
    publishedAt?: string; // ISO string
    bias?: string;        // "left" | "center" | "right" | "center-left" | "center-right"
  }>; 
};


type EvidenceItem = {
  source?: string;
  url?: string;
  excerpt?: string;
};

type KeyClaim = {
  id?: string;
  claim: string;
  verdict?: string;        // e.g. "mostly-true" / "mixed" / "false"
  confidence?: number;     // e.g. 85 (or 0.85) — handled below
  evidence?: EvidenceItem[];
};
export function Popup() {
  const [url, setUrl] = useState<string | null>(null);
  const [page, setPage] = useState<Page>("analysis");
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);


  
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
        // setLoading(false);
      }
    }

    fetchCurrentTabUrl();
  }, []);
   async function analyzeCurrentTab() {
    setError(null);
    setIsAnalyzing(true);

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) throw new Error("No active tab found.");

      // This sends message to content script; content script should forward to background which POSTs to FastAPI
      // const res = await chrome.tabs.sendMessage(tab.id, { type: "TRIGGER_ANALYZE" });
      // ✅ Get the actual built content script file from the extension manifest
      const manifest = chrome.runtime.getManifest();
      const contentFile = manifest.content_scripts?.[0]?.js?.[0];

      if (!contentFile) {
        throw new Error("No content script file found in manifest.");
      }

      // ✅ Inject it (only needed if the tab doesn't already have it)
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: [contentFile], // e.g. "assets/main.tsx-SPegSPP1.js"
      });
      const res = await chrome.tabs.sendMessage(tab.id, { type: "TRIGGER_ANALYZE" });

      console.log("✅ Popup got back:", res);

      if (!res?.ok) {
        throw new Error(res?.error ?? "Analyze failed (no ok response).");
      }
      setAnalysis(res.data ?? null);
      setPage("analysis");
    } catch (e: any) {
      console.error(e);
      setError(e?.message ?? "Unknown error");
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    // <div
    //   style={{
    //     width: 360,
    //     minHeight: 400,
    //     padding: 16,
    //     fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
    //   }}
    // >
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif"}}>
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
      <button
        onClick={analyzeCurrentTab}
        disabled={isAnalyzing}
        style={{ margin: 8, cursor: isAnalyzing ? "not-allowed" : "pointer" }}
      >
        {isAnalyzing ? "Analyzing..." : "Analyze current page"}
      </button>
      {error && (
        <div style={{ margin: "0 8px 12px", fontSize: 12, color: "#b00020" }}>
          {error}
        </div>
      )}

      {/* <button onClick={analyzeCurrentTab}
       style={{
        margin: 8
       }
       
       }>Analyze current page</button> */}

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
      {/* <main
        style={{
          borderRadius: 8,
          border: "1px solid #eee",
          padding: 12,
          fontSize: 13,
          maxHeight: 220,
          overflowY: "auto",
        }}
      > */}
      <main style={{ flex: 1, overflowY: "auto" }}>
        {page === "analysis" && <AnalysisPage url={url} analysis={analysis} />}
        {page === "related" && <RelatedPage url={url} analysis={analysis} />}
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


  // async function analyzeCurrentTab() {
    
  //   const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  //   if (!tab?.id) return;

  //   console.log("👆 Popup sending TRIGGER_ANALYZE to tab", tab.id);

  //   const res = await chrome.tabs.sendMessage(tab.id, {
  //     type: "TRIGGER_ANALYZE",
  //   });
  //   if (res?.ok) setAnalysis(res.data);

  //   console.log("✅ Popup got back:", res);
  // }

function AnalysisPage({ url, analysis }: { url: string | null; analysis: AnalysisResponse | null }) {
  const trustScore = analysis?.trustScore ?? 0;
  // const overallBias = analysis?.biasAnalysis?.overallBias ?? "N/A";
  // const biasScore = analysis?.biasAnalysis?.biasScore;
  const articleTitle = analysis?.article?.title ?? "Untitled article";
  
  return (
    <div>
      <SectionCard title="Overview">
        <div style={{ fontWeight: 600, marginBottom: 6 }}>{articleTitle}</div>
        <div style={{ color: "#666", wordBreak: "break-all" }}>{url ?? "No URL detected"}</div>
        <div style={{ marginTop: 6 }}>
          Status:{" "}
          <span style={{ color: "#666" }}>{analysis ? "Analyzed" : "Not analyzed yet (click button)"}</span>
        </div>
      </SectionCard>

      <SectionCard title="Trust score">
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <div style={{ fontSize: 22, fontWeight: 800 }}>{trustScore}</div>
          <div style={{ color: "#666" }}>/ 100</div>
        </div>
      </SectionCard>

      {/* <SectionCard title="Key claims">
        {claims.length === 0 ? (
          <div style={{ color: "#666" }}>No claims yet.</div>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {claims.map((c: any, i: number) => {
              const text = typeof c === "string" ? c : c?.claim ?? JSON.stringify(c);
              const key = (typeof c === "object" && c?.id) ? c.id : `${i}`;
              return (
                <li key={key} style={{ marginBottom: 6 }}>
                  {text}
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard> */}
      <SectionCard title="Key claims">
        <KeyClaimsSection claims={analysis?.keyClaims ?? []} />
      </SectionCard>

      {/* <SectionCard title="Political lean">
        <div>
          <span style={{ fontWeight: 700 }}>{overallBias}</span>
        </div>
      </SectionCard> */}
      <SectionCard title="Political lean">
        <PoliticalLeanSection
          overallBias={analysis?.biasAnalysis?.overallBias}
          confidence={analysis?.biasAnalysis?.confidence}
          sentiment={analysis?.biasAnalysis?.sentiment}
        />
      </SectionCard>


      {/* <SectionCard title="Bias indicator">
        <div>
          <span style={{ fontWeight: 700 }}>{biasScore ?? "N/A"}</span>
        </div>
      </SectionCard> */}
      <SectionCard title="Bias indicator">
        <BiasIndicatorsSection indicators={analysis?.biasAnalysis?.indicators} />
      </SectionCard>

    </div>
  );
}

type BiasIndicatorItem = {
  key: string;        // "language" | "sources" | ...
  title: string;      // "Language"
  summary?: string;   // short optional
  details?: string;   // long text shown when expanded
};

function BiasIndicatorsSection(props: {
  indicators?: Record<string, string | undefined>;
}) {
  const items: BiasIndicatorItem[] = useMemo(() => {
    const ind = props.indicators ?? {};

    // Order + display labels you want
    const order: Array<{ k: string; title: string }> = [
      { k: "language", title: "Language" },
      { k: "sources", title: "Sources" },
      { k: "framing", title: "Framing" },
    ];

    return order
      .map(({ k, title }) => ({
        key: k,
        title,
        details: ind[k],
      }))
      .filter((x) => (x.details ?? "").trim().length > 0);
  }, [props.indicators]);

  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});

  function toggle(key: string) {
    setOpenMap((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  if (!items.length) {
    return <div style={{ color: "#666", fontSize: 12 }}>No bias indicators available.</div>;
  }

  return (
    <div>
      {items.map((it) => {
        const isOpen = !!openMap[it.key];
        return (
          <div
            key={it.key}
            style={{
              border: "1px solid #eee",
              borderRadius: 12,
              padding: 12,
              marginBottom: 10,
              background: "#fff",
            }}
          >
            <button
              onClick={() => toggle(it.key)}
              style={{
                width: "100%",
                background: "transparent",
                border: "none",
                padding: 0,
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                {/* small icon bubble */}
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 999,
                    display: "grid",
                    placeItems: "center",
                    background: "#eef1f5",
                    color: "#425466",
                    fontSize: 14,
                    flex: "0 0 auto",
                    marginTop: 2,
                    fontWeight: 800,
                  }}
                  aria-hidden="true"
                >
                  !
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: 13, lineHeight: 1.25 }}>
                    {it.title}
                  </div>

                  {/* optional summary line (first sentence) */}
                  <div style={{ marginTop: 6, fontSize: 12, color: "#666" }}>
                    {firstSentence(it.details ?? "")}
                  </div>
                </div>

                <div style={{ color: "#666", fontSize: 18, marginTop: 2 }}>
                  {isOpen ? "▴" : "▾"}
                </div>
              </div>
            </button>

            {isOpen && (
              <div style={{ marginTop: 12, borderTop: "1px solid #eee", paddingTop: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
                  Detailed analysis
                </div>
                <div style={{ fontSize: 12, color: "#333", lineHeight: 1.35 }}>
                  {it.details}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function firstSentence(text: string): string {
  const t = (text ?? "").trim();
  if (!t) return "No summary available.";
  const idx = t.indexOf(".");
  if (idx === -1) return t.length > 120 ? t.slice(0, 120) + "…" : t;
  const sent = t.slice(0, idx + 1);
  return sent.length > 140 ? sent.slice(0, 140) + "…" : sent;
}


function KeyClaimsSection({ claims }: { claims: KeyClaim[] }) {
  // open/close state per claim id
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});

  const normalized = useMemo(() => {
    return claims.map((c, idx) => ({
      ...c,
      _key: c.id ?? `claim-${idx}`,
    }));
  }, [claims]);

  function toggle(key: string) {
    setOpenMap((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  if (!claims || claims.length === 0) {
    return <div style={{ color: "#666", fontSize: 12 }}>No claims found.</div>;
  }

  return (
    <div>
      {normalized.map((c) => {
        const isOpen = !!openMap[c._key];
        const { label, bg, fg, icon } = verdictStyle(c.verdict);
        const confPct = formatConfidence(c.confidence);

        return (
          <div
            key={c._key}
            style={{
              border: "1px solid #eee",
              borderRadius: 12,
              padding: 12,
              marginBottom: 10,
              background: "#fff",
            }}
          >
            {/* Header row */}
            <button
              onClick={() => toggle(c._key)}
              style={{
                width: "100%",
                background: "transparent",
                border: "none",
                padding: 0,
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                {/* Verdict icon */}
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 999,
                    display: "grid",
                    placeItems: "center",
                    background: bg,
                    color: fg,
                    fontSize: 14,
                    flex: "0 0 auto",
                    marginTop: 2,
                  }}
                  aria-hidden="true"
                >
                  {icon}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  {/* Claim sentence */}
                  <div style={{ fontWeight: 800, fontSize: 13, lineHeight: 1.25 }}>
                    {c.claim}
                  </div>

                  {/* Verdict pill + confidence */}
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
                    <span
                      style={{
                        background: bg,
                        color: fg,
                        padding: "4px 10px",
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 700,
                        textTransform: "capitalize",
                      }}
                    >
                      {label}
                    </span>

                    <span style={{ fontSize: 12, color: "#666", fontWeight: 600 }}>
                      {confPct !== null ? `${confPct}% confidence` : "Confidence N/A"}
                    </span>
                  </div>
                </div>

                {/* Dropdown arrow */}
                <div style={{ color: "#666", fontSize: 18, marginTop: 2 }}>
                  {isOpen ? "▴" : "▾"}
                </div>
              </div>
            </button>

            {/* Expanded evidence */}
            {isOpen && (
              <div style={{ marginTop: 12, borderTop: "1px solid #eee", paddingTop: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Evidence</div>

                {(!c.evidence || c.evidence.length === 0) ? (
                  <div style={{ fontSize: 12, color: "#666" }}>No evidence provided.</div>
                ) : (
                  <ul style={{ margin: 0, paddingLeft: 18 }}>
                    {c.evidence.map((e, i) => (
                      <li key={i} style={{ marginBottom: 10 }}>
                        <div style={{ fontSize: 12, fontWeight: 700 }}>
                          {e.source ?? "Unknown source"}
                        </div>

                        {e.url && (
                          <div style={{ fontSize: 12, wordBreak: "break-all", color: "#333" }}>
                            {e.url}
                          </div>
                        )}

                        {e.excerpt && (
                          <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>
                            {e.excerpt}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Map verdict -> pill colors + icon */
function verdictStyle(verdict?: string): { label: string; bg: string; fg: string; icon: string } {
  const v = (verdict ?? "").toLowerCase().replaceAll("_", "-");

  // normalize common backend values
  const key =
    v.includes("mostly") && v.includes("true") ? "mostly-true" :
    v === "true" ? "true" :
    v.includes("mixed") ? "mixed" :
    v.includes("false") ? "false" :
    v.includes("unverified") ? "unverified" :
    v.includes("misleading") ? "misleading" :
    "unknown";

  switch (key) {
    case "true":
      return { label: "True", bg: "#e8f7ee", fg: "#1f7a3a", icon: "✓" };
    case "mostly-true":
      return { label: "Mostly True", bg: "#e8f7ee", fg: "#1f7a3a", icon: "✓" };
    case "mixed":
      return { label: "Mixed", bg: "#fff6d6", fg: "#8a6a00", icon: "!" };
    case "misleading":
      return { label: "Misleading", bg: "#ffe7d6", fg: "#9a4b00", icon: "!" };
    case "false":
      return { label: "False", bg: "#fde7ea", fg: "#9b1c2f", icon: "✕" };
    case "unverified":
      return { label: "Unverified", bg: "#eef1f5", fg: "#425466", icon: "?" };
    default:
      return { label: verdict ? verdict : "Unknown", bg: "#eef1f5", fg: "#425466", icon: "?" };
  }
}

/** Accepts 0–1 or 0–100; returns percent int or null */
function formatConfidence(conf?: number): number | null {
  if (conf === null || conf === undefined) return null;
  if (Number.isNaN(conf)) return null;

  // if backend sends 0.85
  if (conf > 0 && conf <= 1) return Math.round(conf * 100);

  // if backend sends 85
  if (conf >= 0 && conf <= 100) return Math.round(conf);

  return null;
}

function PoliticalLeanSection(props: {
  overallBias?: string;
  confidence?: number;
  sentiment?: string;
}) {
  const biasKey = normalizeLean(props.overallBias);
  const label = leanLabel(biasKey);
  const markerPct = leanPositionPct(biasKey); // 0..100
  const confPct = normalizePercent(props.confidence);
  const sentiment = (props.sentiment ?? "N/A").toLowerCase();

  const sentimentStyle = sentimentPillStyle(sentiment);

  return (
    <div>
      {/* Bar + marker */}
      <div style={{ position: "relative", paddingTop: 26, marginBottom: 14 }}>
        {/* Floating label */}
        <div
          style={{
            position: "absolute",
            left: `calc(${markerPct}% - 52px)`,
            top: 0,
            background: "#6aa6ff",
            color: "white",
            fontWeight: 800,
            fontSize: 14,
            padding: "6px 12px",
            borderRadius: 999,
            whiteSpace: "nowrap",
            boxShadow: "0 1px 0 rgba(0,0,0,0.06)",
          }}
        >
          {label}
        </div>

        {/* Segmented bar */}
        <div
          style={{
            height: 42,
            borderRadius: 999,
            overflow: "hidden",
            display: "flex",
            border: "1px solid #eee",
            background: "#fff",
          }}
        >
          <div style={{ flex: 1, background: "#2d5bff" }} />  {/* left */}
          <div style={{ flex: 1, background: "#6aa6ff" }} />  {/* center-left */}
          <div style={{ flex: 1, background: "#9aa3ad" }} />  {/* center */}
          <div style={{ flex: 1, background: "#f06d6d" }} />  {/* center-right */}
          <div style={{ flex: 1, background: "#d11b1b" }} />  {/* right */}
        </div>

        {/* Marker */}
        <div
          style={{
            position: "absolute",
            left: `calc(${markerPct}% - 3px)`,
            top: 30,
            width: 6,
            height: 32,
            background: "#ffffff",
            borderRadius: 6,
            boxShadow: "0 0 0 2px rgba(0,0,0,0.08)",
          }}
        />
      </div>

      {/* Axis labels */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 12,
          color: "#666",
          fontWeight: 700,
          marginBottom: 14,
          padding: "0 2px",
        }}
      >
        <span>Left</span>
        <span>Center</span>
        <span>Right</span>
      </div>

      {/* Confidence row */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ fontWeight: 800, color: "#333" }}>Confidence</div>
        <div style={{ fontWeight: 900, color: "#333" }}>{confPct !== null ? `${confPct}%` : "N/A"}</div>
      </div>

      <div
        style={{
          height: 10,
          borderRadius: 999,
          background: "#d5d6da",
          overflow: "hidden",
          marginBottom: 14,
        }}
      >
        <div
          style={{
            height: "100%",
            width: confPct !== null ? `${confPct}%` : "0%",
            background: "#0b0b17",
          }}
        />
      </div>

      {/* Sentiment row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontWeight: 800, color: "#333" }}>Sentiment</div>
        <span
          style={{
            padding: "6px 12px",
            borderRadius: 999,
            fontWeight: 800,
            fontSize: 12,
            ...sentimentStyle,
          }}
        >
          {props.sentiment ? capitalize(props.sentiment) : "N/A"}
        </span>
      </div>
    </div>
  );
}

/** ---- helpers ---- */

type LeanKey = "left" | "center-left" | "center" | "center-right" | "right" | "unknown";

function normalizeLean(v?: string): LeanKey {
  const s = (v ?? "").toLowerCase().trim().replaceAll("_", "-");

  if (!s) return "unknown";
  if (s === "left") return "left";
  if (s === "right") return "right";
  if (s === "center") return "center";
  if (s === "centre") return "center";
  if (s === "center-left" || s === "centre-left") return "center-left";
  if (s === "center-right" || s === "centre-right") return "center-right";

  // tolerate variants
  if (s.includes("left") && s.includes("center")) return "center-left";
  if (s.includes("right") && s.includes("center")) return "center-right";

  return "unknown";
}

function leanLabel(k: LeanKey) {
  switch (k) {
    case "left": return "Left";
    case "center-left": return "Center-Left";
    case "center": return "Center";
    case "center-right": return "Center-Right";
    case "right": return "Right";
    default: return "N/A";
  }
}

// place marker across the bar
function leanPositionPct(k: LeanKey): number {
  switch (k) {
    case "left": return 10;
    case "center-left": return 35;
    case "center": return 50;
    case "center-right": return 65;
    case "right": return 90;
    default: return 50;
  }
}

// accepts 0..1 or 0..100
function normalizePercent(x?: number): number | null {
  if (x === undefined || x === null || Number.isNaN(x)) return null;
  if (x > 0 && x <= 1) return Math.round(x * 100);
  if (x >= 0 && x <= 100) return Math.round(x);
  return null;
}

function sentimentPillStyle(sentiment: string): React.CSSProperties {
  const s = sentiment.toLowerCase();
  if (s.includes("positive")) return { background: "#e8f7ee", color: "#1f7a3a" };
  if (s.includes("negative")) return { background: "#fde7ea", color: "#9b1c2f" };
  if (s.includes("neutral")) return { background: "#eef1f5", color: "#425466" };
  return { background: "#eef1f5", color: "#425466" };
}

function capitalize(s: string) {
  if (!s) return s;
  return s[0].toUpperCase() + s.slice(1);
}

// function AnalysisPage({ url }: { url: string | null }) {
  
//   // Later: replace these with real backend results
//   const mockTrustScore = 75;
//   const mockLean = "Center-left";
//   const mockBias = "Low–Medium";

//   const mockClaims = [
//     "Claim 1: ...",
//     "Claim 2: ...",
//     "Claim 3: ...",
//   ];

//   return (
//     <div>
//       <SectionCard title="Overview">
//         <div style={{ color: "#666", wordBreak: "break-all" }}>
//           {url ?? "No URL detected"}
//         </div>
//         <div style={{ marginTop: 6 }}>
//           Status: <span style={{ color: "#666" }}>Ready to analyze</span>
//         </div>
//       </SectionCard>

//       <SectionCard title="Trust score">
//         <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
//           <div style={{ fontSize: 22, fontWeight: 800 }}>{mockTrustScore}</div>
//           <div style={{ color: "#666" }}>/ 100</div>
//         </div>
//         <div style={{ marginTop: 6, color: "#666" }}>
//           Based on sourcing, consistency, and cross-outlet support.
//         </div>
//       </SectionCard>

//       <SectionCard title="Key claims">
//         <ul style={{ margin: 0, paddingLeft: 18 }}>
//           {mockClaims.map((c) => (
//             <li key={c} style={{ marginBottom: 6 }}>
//               {c}
//             </li>
//           ))}
//         </ul>
//       </SectionCard>

//       <SectionCard title="Political lean">
//         <div>
//           <span style={{ fontWeight: 700 }}>{mockLean}</span>
//         </div>
//         <div style={{ marginTop: 6, color: "#666" }}>
//           Explanation: detected framing + topic selection signals.
//         </div>
//       </SectionCard>

//       <SectionCard title="Bias indicator">
//         <div>
//           <span style={{ fontWeight: 700 }}>{mockBias}</span>
//         </div>
//         <div style={{ marginTop: 6, color: "#666" }}>
//           Notes: loaded language, missing counterpoints, certainty cues.
//         </div>
//       </SectionCard>
//     </div>
//   );
// }

// function RelatedPage({ url }: { url: string | null }) {
//   return (
//     <div>
//       <h2 style={{ fontSize: 14, marginTop: 0 }}>Related Articles</h2>
//       <p style={{ marginTop: 0 }}>
//         Here you’ll list key claims extracted from:
//       </p>
//       <code
//         style={{
//           display: "block",
//           fontSize: 11,
//           background: "#f4f4f4",
//           padding: 6,
//           borderRadius: 4,
//           wordBreak: "break-all",
//         }}
//       >
//         {url ?? "No URL yet"}
//       </code>
//       <p style={{ fontSize: 12, marginTop: 8 }}>
//         Each claim can have:
//       </p>
//       <ul style={{ paddingLeft: 18 }}>
//         <li>Verdict (true / mixed / false / unverified)</li>
//         <li>Confidence score</li>
//         <li>Evidence links</li>
//       </ul>
//     </div>
//   );
// }

function RelatedPage({ analysis }: { url: string | null; analysis: AnalysisResponse | null }) {
  const related = analysis?.relatedArticles ?? [];

  return (
    <div style={{ padding: 12 }}>
      <div style={{ fontSize: 18, fontWeight: 900, marginBottom: 6 }}>
        Related Coverage
      </div>
      <div style={{ fontSize: 13, color: "#666", marginBottom: 14 }}>
        See how different news outlets are covering this topic
      </div>

      {related.length === 0 ? (
        <div style={{ fontSize: 12, color: "#666" }}>
          No related articles yet. Run analysis first.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {related.map((a, idx) => (
            <RelatedArticleCard key={a.id ?? idx} article={a} />
          ))}
        </div>
      )}
    </div>
  );
}

function RelatedArticleCard(props: { article: NonNullable<AnalysisResponse["relatedArticles"]>[number] }) {
  const a = props.article;
  const pill = leanPill(a.bias);
  const timeAgo = formatTimeAgo(a.publishedAt);

  return (
    <div
      style={{
        border: "1px solid #eee",
        borderRadius: 16,
        padding: 16,
        background: "#fff",
      }}
    >
      {/* Title row + external link icon */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <div style={{ fontSize: 18, fontWeight: 900, lineHeight: 1.2 }}>
          {a.title ?? "Untitled"}
        </div>

        {a.url ? (
          <a
            href={a.url}
            target="_blank"
            rel="noreferrer"
            style={{
              textDecoration: "none",
              color: "#8a8f98",
              fontSize: 18,
              padding: 6,
              borderRadius: 10,
            }}
            title="Open article"
          >
            ↗
          </a>
        ) : (
          <span style={{ color: "#ccc", fontSize: 18, padding: 6 }}>↗</span>
        )}
      </div>

      {/* Excerpt */}
      {a.excerpt && (
        <div style={{ marginTop: 12, fontSize: 15, color: "#616975", lineHeight: 1.45 }}>
          {trimExcerpt(a.excerpt, 180)}
        </div>
      )}

      {/* Footer row */}
      <div
        style={{
          marginTop: 16,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div style={{ fontSize: 14, color: "#7b828c", fontWeight: 600 }}>
          {(a.source ?? "Unknown outlet")}{timeAgo ? `  •  ${timeAgo}` : ""}
        </div>

        <span
          style={{
            padding: "6px 12px",
            borderRadius: 999,
            fontWeight: 900,
            fontSize: 13,
            ...pill,
          }}
        >
          {pill.label}
        </span>
      </div>
    </div>
  );
}

function leanPill(bias?: string): { label: string; background: string; color: string } {
  const b = (bias ?? "").toLowerCase().replaceAll("_", "-").trim();

  // Match screenshot: Left=blue, Center=gray, Right=red
  if (b.includes("left")) {
    // center-left also counts as left-ish
    return { label: "Left", background: "#2d5bff", color: "#fff" };
  }
  if (b.includes("right")) {
    // center-right also counts as right-ish
    return { label: "Right", background: "#d11b1b", color: "#fff" };
  }
  if (b.includes("center")) {
    return { label: "Center", background: "#9aa3ad", color: "#fff" };
  }

  return { label: "N/A", background: "#eef1f5", color: "#425466" };
}

function trimExcerpt(text: string, maxLen: number) {
  const t = (text ?? "").trim();
  if (!t) return "";
  if (t.length <= maxLen) return t;
  return t.slice(0, maxLen).trimEnd() + "…";
}

/** expects ISO string; returns "18d ago", "3h ago" etc */
function formatTimeAgo(iso?: string): string | null {
  if (!iso) return null;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return null;

  const diffMs = Date.now() - dt.getTime();
  const diffSec = Math.max(0, Math.floor(diffMs / 1000));

  const min = Math.floor(diffSec / 60);
  const hr = Math.floor(min / 60);
  const day = Math.floor(hr / 24);

  if (day >= 1) return `${day}d ago`;
  if (hr >= 1) return `${hr}h ago`;
  if (min >= 1) return `${min}m ago`;
  return `just now`;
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
