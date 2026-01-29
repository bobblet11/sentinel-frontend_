import { useMemo, useState } from "react";
import type { ArticleRow, Lean } from "./types";

const MOCK: ArticleRow[] = [
  {
    id: "1",
    title: "Climate Policy Faces Republican Opposition",
    outlet: "Conservative Daily",
    url: "https://example.com/1",
    topic: "Climate",
    leaning: "Right",
    trustScore: 62,
    publishedAt: "2025-12-20T10:00:00Z",
  },
  {
    id: "2",
    title: "Global Leaders Reach Climate Agreement",
    outlet: "Reuters",
    url: "https://example.com/2",
    topic: "Climate",
    leaning: "Center",
    trustScore: 84,
    publishedAt: "2025-12-19T09:10:00Z",
  },
  {
    id: "3",
    title: "Healthcare Reform Plan Announced",
    outlet: "Progressive Times",
    url: "https://example.com/3",
    topic: "Health",
    leaning: "Left",
    trustScore: 71,
    publishedAt: "2025-12-18T14:30:00Z",
  },
  {
    id: "4",
    title: "Scientists Warn of Rising Sea Levels",
    outlet: "The Guardian",
    url: "https://example.com/4",
    topic: "Climate",
    leaning: "Center-Left",
    trustScore: 88,
    publishedAt: "2025-12-21T08:15:00Z",
  },
  {
    id: "5",
    title: "Tech Giants Face Antitrust Legislation",
    outlet: "Wall Street Journal",
    url: "https://example.com/5",
    topic: "Technology",
    leaning: "Center-Right",
    trustScore: 79,
    publishedAt: "2025-12-20T16:45:00Z",
  },
  {
    id: "6",
    title: "New AI Regulation Framework Proposed",
    outlet: "TechCrunch",
    url: "https://example.com/6",
    topic: "Technology",
    leaning: "Center",
    trustScore: 75,
    publishedAt: "2025-12-19T12:20:00Z",
  },
  {
    id: "7",
    title: "Medicare Expansion Bill Gains Support",
    outlet: "The Nation",
    url: "https://example.com/7",
    topic: "Health",
    leaning: "Left",
    trustScore: 68,
    publishedAt: "2025-12-17T11:00:00Z",
  },
  {
    id: "8",
    title: "Federal Reserve Raises Interest Rates",
    outlet: "Bloomberg",
    url: "https://example.com/8",
    topic: "Economy",
    leaning: "Center",
    trustScore: 91,
    publishedAt: "2025-12-20T14:30:00Z",
  },
  {
    id: "9",
    title: "Immigration Reform Debate Intensifies",
    outlet: "Fox News",
    url: "https://example.com/9",
    topic: "Politics",
    leaning: "Right",
    trustScore: 58,
    publishedAt: "2025-12-19T18:00:00Z",
  },
  {
    id: "10",
    title: "Supreme Court Ruling on Voting Rights",
    outlet: "NPR",
    url: "https://example.com/10",
    topic: "Politics",
    leaning: "Center-Left",
    trustScore: 86,
    publishedAt: "2025-12-18T10:45:00Z",
  },
  {
    id: "11",
    title: "Unemployment Rate Hits Record Low",
    outlet: "CNBC",
    url: "https://example.com/11",
    topic: "Economy",
    leaning: "Center",
    trustScore: 82,
    publishedAt: "2025-12-21T09:30:00Z",
  },
  {
    id: "12",
    title: "Private Healthcare Costs Continue to Rise",
    outlet: "Forbes",
    url: "https://example.com/12",
    topic: "Health",
    leaning: "Center-Right",
    trustScore: 76,
    publishedAt: "2025-12-16T15:20:00Z",
  },
  {
    id: "13",
    title: "Renewable Energy Investment Surges",
    outlet: "Mother Jones",
    url: "https://example.com/13",
    topic: "Climate",
    leaning: "Left",
    trustScore: 73,
    publishedAt: "2025-12-17T13:40:00Z",
  },
  {
    id: "14",
    title: "Big Tech Unveils New Privacy Features",
    outlet: "Wired",
    url: "https://example.com/14",
    topic: "Technology",
    leaning: "Center-Left",
    trustScore: 81,
    publishedAt: "2025-12-18T07:50:00Z",
  },
  {
    id: "15",
    title: "Congressional Gridlock Over Budget Bill",
    outlet: "Politico",
    url: "https://example.com/15",
    topic: "Politics",
    leaning: "Center",
    trustScore: 78,
    publishedAt: "2025-12-20T11:15:00Z",
  },
];

type GroupBy = "none" | "topic" | "leaning";

export default function App() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string>("All");
  const [lean, setLean] = useState<Lean | "All">("All");
  const [groupBy, setGroupBy] = useState<GroupBy>("topic");

  const topics = useMemo(() => {
    const set = new Set(MOCK.map((a) => a.topic));
    return ["All", ...Array.from(set).sort()];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return MOCK.filter((a) => {
      const matchesQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.outlet.toLowerCase().includes(q) ||
        a.topic.toLowerCase().includes(q);

      const matchesTopic = topic === "All" || a.topic === topic;
      const matchesLean = lean === "All" || a.leaning === lean;

      return matchesQuery && matchesTopic && matchesLean;
    }).sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }, [query, topic, lean]);

  const grouped = useMemo(() => {
    if (groupBy === "none") return { All: filtered } as Record<string, ArticleRow[]>;

    const keyFn = groupBy === "topic" ? (a: ArticleRow) => a.topic : (a: ArticleRow) => a.leaning;
    const out: Record<string, ArticleRow[]> = {};

    for (const a of filtered) {
      const k = keyFn(a);
      out[k] ??= [];
      out[k].push(a);
    }
    return out;
  }, [filtered, groupBy]);

  const metrics = useMemo(() => {
    const uniqueTopics = new Set(filtered.map((a) => a.topic)).size;
    const avgTrust = filtered.length > 0
      ? Math.round(filtered.reduce((sum, a) => sum + a.trustScore, 0) / filtered.length)
      : 0;

    return {
      articlesTracked: filtered.length,
      topicsCount: uniqueTopics,
      avgTrustScore: avgTrust,
    };
  }, [filtered]);

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: 20, fontFamily: "system-ui" }}>
      <header style={{ marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Sentinel Dashboard</h1>
        <p style={{ margin: "6px 0 0", color: "#666" }}>
          Monitor coverage by topic and political leaning.
        </p>
      </header>

      {/* Controls */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.2fr 0.8fr 0.8fr 0.8fr",
          gap: 10,
          marginBottom: 14,
        }}
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search title, outlet, topic…"
          style={inputStyle}
        />

        <select value={topic} onChange={(e) => setTopic(e.target.value)} style={inputStyle}>
          {topics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select value={lean} onChange={(e) => setLean(e.target.value as any)} style={inputStyle}>
          {["All", "Left", "Center-Left", "Center", "Center-Right", "Right", "Unknown"].map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>

        <select value={groupBy} onChange={(e) => setGroupBy(e.target.value as GroupBy)} style={inputStyle}>
          <option value="none">No grouping</option>
          <option value="topic">Group by topic</option>
          <option value="leaning">Group by leaning</option>
        </select>
      </div>

      {/* Metrics */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <MetricCard
          label="Articles Tracked"
          value={metrics.articlesTracked}
        />
        <MetricCard
          label="Topics"
          value={metrics.topicsCount}
        />
        <MetricCard
          label="Avg Trust Score"
          value={metrics.avgTrustScore}
        />
      </div>

      {/* Table(s) */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {Object.entries(grouped).map(([groupName, rows]) => (
          <div key={groupName}>
            {groupBy !== "none" && (
              <div style={{ fontWeight: 800, marginBottom: 8 }}>
                {groupName} <span style={{ color: "#666", fontWeight: 600 }}>({rows.length})</span>
              </div>
            )}

            <div style={{ border: "1px solid #eee", borderRadius: 12, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#fafafa", textAlign: "left" }}>
                    <Th>Title</Th>
                    <Th>Topic</Th>
                    <Th style={{ minWidth: 120 }}>Leaning</Th>
                    <Th>Trust</Th>
                    <Th>Outlet</Th>
                    <Th>Published</Th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((a) => (
                    <tr key={a.id} style={{ borderTop: "1px solid #eee" }}>
                      <Td>
                        <a href={a.url} target="_blank" rel="noreferrer" style={{ color: "#111", fontWeight: 700 }}>
                          {a.title}
                        </a>
                      </Td>
                      <Td>{a.topic}</Td>
                      <Td style={{ minWidth: 120 }}>
                        <LeanPill lean={a.leaning} />
                      </Td>
                      <Td>{a.trustScore}</Td>
                      <Td>{a.outlet}</Td>
                      <Td>{new Date(a.publishedAt).toLocaleDateString()}</Td>
                    </tr>
                  ))}

                  {rows.length === 0 && (
                    <tr>
                      <Td colSpan={6} style={{ color: "#666", padding: 16 }}>
                        No results.
                      </Td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div
      style={{
        border: "1px solid #eee",
        borderRadius: 12,
        padding: 16,
        background: "#fafafa",
      }}
    >
      <div style={{ fontSize: 12, color: "#666", fontWeight: 700, marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color: "#111" }}>
        {value}
      </div>
    </div>
  );
}

function Th(props: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <th style={{ padding: 12, fontSize: 12, color: "#666", fontWeight: 800, ...(props.style ?? {}) }}>{props.children}</th>;
}

function Td(props: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return <td {...props} style={{ padding: 12, fontSize: 13, verticalAlign: "top", ...(props.style ?? {}) }} />;
}

function LeanPill({ lean }: { lean: Lean }) {
  const style = pillStyle(lean);
  return (
    <span style={{ ...style, padding: "5px 10px", borderRadius: 999, fontSize: 12, fontWeight: 800 }}>
      {lean}
    </span>
  );
}

function pillStyle(lean: Lean) {
  const l = lean.toLowerCase();
  if (l.includes("left")) return { background: "#2d5bff", color: "#fff" };
  if (l.includes("right")) return { background: "#d11b1b", color: "#fff" };
  if (l.includes("center")) return { background: "#9aa3ad", color: "#fff" };
  return { background: "#eef1f5", color: "#425466" };
}

const inputStyle: React.CSSProperties = {
  padding: "10px 12px",
  border: "1px solid #ddd",
  borderRadius: 10,
  fontSize: 13,
  outline: "none",
};
