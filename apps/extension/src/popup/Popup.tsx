// src/popup/Popup.tsx
import { useEffect, useState, useMemo } from "react";
import * as S from "./styles";

type Page = "analysis" | "related" | "settings";

type AnalysisResponse = {
  article?: {
    title?: string;
    source?: string;
    url?: string;
    author?: string;
    published_date?: string;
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
  stance?: "supporting" | "disputing";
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
  const [extractedTitle, setExtractedTitle] = useState<string | null>(null);
  const [extractedPublishedDate, setExtractedPublishedDate] = useState<string | null>(null);


  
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

  // Listen for job completion messages from background script
  useEffect(() => {
    const handleBackgroundMessage = (msg: any) => {
      if (msg.type === "JOB_COMPLETED") {
        console.log("🎉 Popup received JOB_COMPLETED:", msg);
        setAnalysis(msg.data ?? null);
        setIsAnalyzing(false);
        setPage("analysis");
      }
    };

    chrome.runtime.onMessage.addListener(handleBackgroundMessage);
    return () => {
      chrome.runtime.onMessage.removeListener(handleBackgroundMessage);
    };
  }, []);

  // Check storage for any previously completed jobs when component mounts
  useEffect(() => {
    const checkStoredResults = async () => {
      try {
        if (!chrome?.storage?.local) return;
        
        const allItems = await chrome.storage.local.get(null);
        // Look for any completed job results
        for (const [key, value] of Object.entries(allItems)) {
          const storedJob = value as { status?: string; data?: AnalysisResponse };
          if (key.startsWith("job_") && storedJob?.status === "completed" && storedJob?.data) {
            console.log("📦 Found stored job result:", key, storedJob.data);
            setAnalysis(storedJob.data);
            setIsAnalyzing(false);
            setPage("analysis");
            break; // Use the first completed job found
          }
        }
      } catch (err) {
        console.error("Error checking stored results:", err);
      }
    };

    checkStoredResults();
  }, []);
   async function analyzeCurrentTab() {
    setError(null);
    setIsAnalyzing(true);

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) throw new Error("No active tab found.");

      // Try to send a test message to see if content script is already loaded
      let contentScriptLoaded = false;
      try {
        await chrome.tabs.sendMessage(tab.id, { type: "PING" });
        contentScriptLoaded = true;
      } catch (e) {
        // Content script not loaded yet, will inject below
        contentScriptLoaded = false;
      }

      // Inject content script only if not already loaded
      if (!contentScriptLoaded) {
        const manifest = chrome.runtime.getManifest();
        const contentFile = manifest.content_scripts?.[0]?.js?.[0];

        if (!contentFile) {
          throw new Error("No content script file found in manifest.");
        }

        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: [contentFile], // e.g. "assets/main.tsx-SPegSPP1.js"
        });
      }

      const res = await chrome.tabs.sendMessage(tab.id, { type: "TRIGGER_ANALYZE" });

      console.log("✅ Popup got back:", res);

      if (!res?.ok) {
        throw new Error(res?.error ?? "Analyze failed (no ok response).");
      }
      setAnalysis(res.data ?? null);
      setUrl(tab.url ?? null); // Update URL to match the analyzed page
      setExtractedTitle(res.extractedTitle ?? null); // Store extracted title from page
      setExtractedPublishedDate(res.extractedPublishedDate ?? null);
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
    <div style={S.containers.popup}>
      {/* Header */}
      <header style={S.containers.header}>
        <h1 style={S.text.title}>Sentinel</h1>
        <p style={S.text.subtitle}>
          Real-time article analysis
        </p>
      </header>


      <button
        onClick={analyzeCurrentTab}
        disabled={isAnalyzing}
        style={isAnalyzing ? S.buttons.analyzeDisabled : S.buttons.analyze}
      >
        {isAnalyzing ? "Analyzing..." : "Analyze current page"}
      </button>
      {error && (
        <div style={S.text.error}>
          {error}
        </div>
      )}

      <nav style={S.containers.nav}>
        <TabButton label="Analysis" active={page === "analysis"} onClick={() => setPage("analysis")} />
        <TabButton label="Related" active={page === "related"} onClick={() => setPage("related")} />
        <TabButton label="Settings" active={page === "settings"} onClick={() => setPage("settings")} />
      </nav>

      <main style={S.containers.main}>
        {page === "analysis" && (
          <AnalysisPage
            url={url}
            analysis={analysis}
            extractedTitle={extractedTitle}
            extractedPublishedDate={extractedPublishedDate}
          />
        )}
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
      style={S.buttons.tab.base(props.active)}
    >
      {props.label}
    </button>
  );
}
function SectionCard(props: { title: string; children: React.ReactNode }) {
  return (
    <section style={S.cards.section}>
      <div style={S.typography.sectionTitle}>
        {props.title}
      </div>
      <div style={S.typography.sectionBody}>{props.children}</div>
    </section>
  );
}


function AnalysisPage({
  url,
  analysis,
  extractedTitle,
  extractedPublishedDate,
}: {
  url: string | null;
  analysis: AnalysisResponse | null;
  extractedTitle: string | null;
  extractedPublishedDate: string | null;
}) {
  const trustScore = analysis?.trustScore ?? 0;
  const articleTitle = extractedTitle || "Untitled article";
  const articleUrl = url ?? "No URL detected";
  const publishedDate = analysis?.article?.published_date ?? extractedPublishedDate;
  
  return (
    <div style={S.containers.page}>
      <div style={S.typography.title}>
        Analysis
      </div>
      <div style={S.typography.subtitle}>
        Real-time fact-checking and bias detection
      </div>
      <SectionCard title="Overview">
        <div style={{ fontWeight: 600, marginBottom: 6 }}>{articleTitle}</div>
        {analysis?.article?.source && (
          <div style={S.text.muted}>
            {analysis.article.source}
          </div>
        )}
        {analysis?.article?.author && (
          <div style={{ ...S.text.muted, marginTop: 4 }}>
            By {analysis.article.author}
          </div>
        )}
        {publishedDate && (
          <div style={{ ...S.text.muted, marginTop: 4 }}>
            Published {new Date(publishedDate).toLocaleString()}
          </div>
        )}
        <div style={{ ...S.text.muted, marginTop: 6 }}>{articleUrl}</div>
        <div style={{ marginTop: 6 }}>
          Status:{" "}
          <span style={S.text.muted}>{analysis ? "Analyzed" : "Not analyzed yet (click button)"}</span>
        </div>
      </SectionCard>

      <SectionCard title="Trust score">
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <div style={{ fontSize: 22, fontWeight: 800 }}>{trustScore}</div>
          <div style={S.text.muted}>/ 100</div>
        </div>
      </SectionCard>

      <SectionCard title="Key claims">
        <KeyClaimsSection claims={analysis?.keyClaims ?? []} />
      </SectionCard>

      <SectionCard title="Political lean">
        <PoliticalLeanSection
          overallBias={analysis?.biasAnalysis?.overallBias}
          confidence={analysis?.biasAnalysis?.confidence}
          sentiment={analysis?.biasAnalysis?.sentiment}
        />
      </SectionCard>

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
                    {c.evidence.map((e, i) => {
                      const stance = e.stance ?? "supporting";
                      const stanceIsSupporting = stance === "supporting";
                      return (
                        <li key={i} style={{ marginBottom: 10 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ fontSize: 12, fontWeight: 700 }}>
                              {e.source ?? "Unknown source"}
                            </div>
                            <span
                              style={{
                                background: stanceIsSupporting ? S.colors.verdictTrue.bg : S.colors.verdictFalse.bg,
                                color: stanceIsSupporting ? S.colors.verdictTrue.fg : S.colors.verdictFalse.fg,
                                padding: "2px 8px",
                                borderRadius: 999,
                                fontSize: 11,
                                fontWeight: 700,
                              }}
                            >
                              {stanceIsSupporting ? "Supporting" : "Disputing"}
                            </span>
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
                      );
                    })}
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
      return { label: "Supported", bg: S.colors.verdictTrue.bg, fg: S.colors.verdictTrue.fg, icon: "✓" };
    case "mostly-true":
      return { label: "Supported", bg: S.colors.verdictTrue.bg, fg: S.colors.verdictTrue.fg, icon: "✓" };
    case "mixed":
      return { label: "Mixed", bg: S.colors.verdictMixed.bg, fg: S.colors.verdictMixed.fg, icon: "!" };
    case "misleading":
      return { label: "Misleading", bg: S.colors.verdictMisleading.bg, fg: S.colors.verdictMisleading.fg, icon: "!" };
    case "false":
      return { label: "Disputed", bg: S.colors.verdictFalse.bg, fg: S.colors.verdictFalse.fg, icon: "✕" };
    case "unverified":
      return { label: "Unverified", bg: S.colors.verdictUnverified.bg, fg: S.colors.verdictUnverified.fg, icon: "?" };
    default:
      return { label: verdict ? verdict : "Unknown", bg: S.colors.verdictUnverified.bg, fg: S.colors.verdictUnverified.fg, icon: "?" };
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
  const labelColor = leanColor(biasKey);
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
            left: `${markerPct}%`,
            top: 0,
            transform: "translateX(-50%)",
            background: labelColor,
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

// get color for the lean segment
function leanColor(k: LeanKey): string {
  switch (k) {
    case "left": return "#2d5bff";
    case "center-left": return "#6aa6ff";
    case "center": return "#9aa3ad";
    case "center-right": return "#f06d6d";
    case "right": return "#d11b1b";
    default: return "#9aa3ad";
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
  if (s.includes("positive")) return S.colors.sentimentPositive;
  if (s.includes("negative")) return S.colors.sentimentNegative;
  if (s.includes("neutral")) return S.colors.sentimentNeutral;
  return S.colors.sentimentNeutral;
}

function capitalize(s: string) {
  if (!s) return s;
  return s[0].toUpperCase() + s.slice(1);
}


function RelatedPage({ analysis }: { url: string | null; analysis: AnalysisResponse | null }) {
  const related = analysis?.relatedArticles ?? [];

  return (
    <div style={S.containers.page}>
      <div style={S.typography.title}>
        Related Coverage
      </div>
      <div style={S.typography.subtitle}>
        See how different news outlets are covering this topic
      </div>

      {related.length === 0 ? (
        <div style={{ fontSize: 12, color: "#666" }}>
          No related articles yet. Run analysis first.
        </div>
      ) : (
        <div style={S.flex.column}>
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
    <div style={S.cards.claim}>
      {/* Title row + external link icon */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <div style={S.typography.claimText}>
          {a.title ?? "Untitled"}
        </div>

        {a.url ? (
          <a
            href={a.url}
            target="_blank"
            rel="noreferrer"
            style={S.links.external}
            title="Open article"
          >
            ↗
          </a>
        ) : (
          <span style={S.links.disabled}>↗</span>
        )}
      </div>

      {/* Excerpt */}
      {a.excerpt && (
        <div style={{ marginTop: 12, fontSize: 12, color: S.colors.secondary, lineHeight: 1.45 }}>
          {trimExcerpt(a.excerpt, 180)}
        </div>
      )}

      {/* Footer row */}
      <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <div style={{ fontSize: 11, color: S.colors.tertiary, fontWeight: 600 }}>
          {(a.source ?? "Unknown outlet")}{timeAgo ? `  •  ${timeAgo}` : ""}
        </div>

        <span style={S.pills.bias(pill.background)}>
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
    return { label: "Left", background: S.colors.biasLeft, color: "#fff" };
  }
  if (b.includes("right")) {
    // center-right also counts as right-ish
    return { label: "Right", background: S.colors.biasRight, color: "#fff" };
  }
  if (b.includes("center")) {
    return { label: "Center", background: S.colors.biasCenter, color: "#fff" };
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
    <div style={S.containers.page}>
      <div style={S.typography.title}>
        Settings
      </div>
      <div style={S.typography.subtitle}>
        Customize your analysis preferences
      </div>
      <h2 style={{ fontSize: 14, marginTop: 0 }}>Preferences</h2>
      <p style={{ marginTop: 0 }}>
        Example settings you might add:
      </p>
      <ul style={S.list.base}>
        <li>Enable / disable auto-analysis on load</li>
        <li>Preferred political spectrum visualization</li>
        <li>Data sharing & privacy controls</li>
      </ul>
    </div>
  );
}
