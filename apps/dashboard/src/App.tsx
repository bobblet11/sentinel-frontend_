import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import type { ArticlesResponse, Lean } from "./types";

const API_BASE = "https://sentinel-api.sentinel-fyp.com";
const PAGE_SIZE = 25;

// ── API helpers ──────────────────────────────────────────────

async function fetchArticles(params: {
  search?: string;
  leaning?: string;
  outlet?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}): Promise<ArticlesResponse> {
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.leaning && params.leaning !== "All") qs.set("leaning", params.leaning);
  if (params.outlet && params.outlet !== "All") qs.set("outlet", params.outlet);
  if (params.dateFrom) qs.set("date_from", params.dateFrom);
  if (params.dateTo) qs.set("date_to", params.dateTo);
  qs.set("page", String(params.page ?? 1));
  qs.set("limit", String(params.limit ?? PAGE_SIZE));

  const res = await fetch(`${API_BASE}/api/v1/articles?${qs}`);
  if (!res.ok) throw new Error(res.statusText);
  const json = await res.json();

  return {
    articles: json.articles.map((a: any) => ({
      id: String(a.id),
      title: a.title || "Untitled",
      outlet: a.news_outlet || "Unknown",
      url: a.article_url || "#",
      leaning: a.bias || "Unknown",
      trustScore: a.trust_score ?? 0,
      publishedAt: a.created_at || new Date().toISOString(),
    })),
    total: json.total,
    page: json.page,
    pages: json.pages,
  };
}

async function fetchOutlets(): Promise<string[]> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/outlets`);
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

// ── Debounce hook ────────────────────────────────────────────

function useDebounce(value: string, ms = 400): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

// ── App ──────────────────────────────────────────────────────

export default function App() {
  // Filters
  const [search, setSearch] = useState("");
  const [lean, setLean] = useState<Lean | "All">("All");
  const [outlet, setOutlet] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [groupBy, setGroupBy] = useState<"none" | "outlet">("outlet");

  // Data
  const [data, setData] = useState<ArticlesResponse>({ articles: [], total: 0, page: 1, pages: 0 });
  const [outlets, setOutlets] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const debouncedSearch = useDebounce(search);
  const fetchIdRef = useRef(0);

  // Fetch outlet list once
  useEffect(() => {
    fetchOutlets().then((list) => setOutlets(list));
  }, []);

  // Reset to page 1 when any filter changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, lean, outlet, dateFrom, dateTo]);

  // Fetch articles on filter/page change
  const loadArticles = useCallback(async () => {
    const id = ++fetchIdRef.current;
    setIsLoading(true);
    setError("");
    try {
      const result = await fetchArticles({
        search: debouncedSearch,
        leaning: lean,
        outlet,
        dateFrom,
        dateTo,
        page,
        limit: PAGE_SIZE,
      });
      if (id === fetchIdRef.current) setData(result);
    } catch (e: any) {
      if (id === fetchIdRef.current) setError(e.message || "Failed to load articles");
    } finally {
      if (id === fetchIdRef.current) setIsLoading(false);
    }
  }, [debouncedSearch, lean, outlet, dateFrom, dateTo, page]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const groupedArticles = useMemo<Array<[string, typeof data.articles]>>(() => {
    if (groupBy === "none") return [["All articles", data.articles]];

    const buckets = new Map<string, typeof data.articles>();
    for (const article of data.articles) {
      const key = article.outlet?.trim() || "Unknown";
      const existing = buckets.get(key) ?? [];
      existing.push(article);
      buckets.set(key, existing);
    }

    const sorted = Array.from(buckets.entries()).sort(
      (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])
    );

    if (sorted.length <= 5) return sorted;

    const top = sorted.slice(0, 5);
    const otherArticles = sorted.slice(5).flatMap(([, articles]) => articles);
    return otherArticles.length ? [...top, ["Other outlets", otherArticles]] : top;
  }, [data.articles, groupBy]);

  const topOutlet = groupBy === "outlet" ? groupedArticles[0]?.[0] ?? "—" : "—";

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: 20, fontFamily: "system-ui" }}>
      <header style={{ marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Sentinel Dashboard</h1>
        <p style={{ margin: "6px 0 0", color: "#666" }}>
          Explore {data.total.toLocaleString()} articles across news outlets.
        </p>
      </header>

      {/* Metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
        <MetricCard label="Total Articles" value={data.total.toLocaleString()} />
        <MetricCard label="Outlets" value={outlets.length || "—"} />
        <MetricCard label="Top Outlet" value={topOutlet} />
        <MetricCard label="Page" value={`${data.page} / ${data.pages || 1}`} />
      </div>

      {/* Filters */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title or outlet…"
          style={inputStyle}
        />
        <select value={lean} onChange={(e) => setLean(e.target.value as any)} style={inputStyle}>
          {["All", "Left", "Center-Left", "Center", "Center-Right", "Right", "Unknown"].map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <select value={outlet} onChange={(e) => setOutlet(e.target.value)} style={inputStyle}>
          <option value="All">All outlets</option>
          {outlets.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} style={inputStyle} title="From date" />
        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} style={inputStyle} title="To date" />
        <select value={groupBy} onChange={(e) => setGroupBy(e.target.value as "none" | "outlet")} style={inputStyle}>
          <option value="outlet">Group by top outlets</option>
          <option value="none">No grouping</option>
        </select>
      </div>

      {/* Status */}
      {isLoading && <p style={{ fontSize: 12, color: "#999", marginBottom: 8 }}>Loading…</p>}
      {error && <p style={{ fontSize: 12, color: "#c00", marginBottom: 8 }}>Error: {error}</p>}

      {/* Results */}
      {groupBy === "outlet" && groupedArticles.length > 0 && (
        <p style={{ fontSize: 12, color: "#666", marginBottom: 8 }}>
          Grouped by the top news outlets on this page.
        </p>
      )}

      {groupedArticles.length === 0 ? (
        !isLoading && (
          <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 16, color: "#666", marginBottom: 14 }}>
            No results.
          </div>
        )
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 14 }}>
          {groupedArticles.map(([groupName, articles]) => (
            <div key={groupName}>
              {groupBy === "outlet" && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "0 0 8px" }}>
                  <h2 style={{ margin: 0, fontSize: 15 }}>{groupName}</h2>
                  <span style={{ fontSize: 12, color: "#666" }}>({articles.length})</span>
                </div>
              )}
              <ArticleTable articles={articles} />
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data.pages > 1 && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
          <PageBtn disabled={page <= 1} onClick={() => setPage(1)}>«</PageBtn>
          <PageBtn disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>‹ Prev</PageBtn>
          <span style={{ fontSize: 13, padding: "0 8px" }}>
            Page {data.page} of {data.pages}
          </span>
          <PageBtn disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>Next ›</PageBtn>
          <PageBtn disabled={page >= data.pages} onClick={() => setPage(data.pages)}>»</PageBtn>
        </div>
      )}
    </div>
  );
}

// ── Small components ─────────────────────────────────────────

function MetricCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 16, background: "#fafafa" }}>
      <div style={{ fontSize: 12, color: "#666", fontWeight: 700, marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 900, color: "#111" }}>{value}</div>
    </div>
  );
}

function ArticleTable({ articles }: { articles: ArticlesResponse["articles"] }) {
  return (
    <div style={{ border: "1px solid #eee", borderRadius: 12, overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#fafafa", textAlign: "left" }}>
            <Th>Title</Th>
            <Th>Outlet</Th>
            <Th style={{ minWidth: 120 }}>Leaning</Th>
            <Th>Trust</Th>
            <Th>Published</Th>
          </tr>
        </thead>
        <tbody>
          {articles.map((a) => (
            <tr key={a.id} style={{ borderTop: "1px solid #eee" }}>
              <Td>
                <a href={a.url} target="_blank" rel="noreferrer" style={{ color: "#111", fontWeight: 700 }}>
                  {a.title}
                </a>
              </Td>
              <Td>{a.outlet}</Td>
              <Td style={{ minWidth: 120 }}>
                <LeanPill lean={a.leaning} />
              </Td>
              <Td>{a.trustScore}</Td>
              <Td>{new Date(a.publishedAt).toLocaleDateString()}</Td>
            </tr>
          ))}
          {articles.length === 0 && (
            <tr>
              <Td colSpan={5} style={{ color: "#666", padding: 16 }}>No results.</Td>
            </tr>
          )}
        </tbody>
      </table>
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
    <span style={{ ...style, padding: "5px 10px", borderRadius: 999, fontSize: 12, fontWeight: 800 }}>{lean}</span>
  );
}

function PageBtn(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      style={{
        padding: "6px 14px",
        border: "1px solid #ddd",
        borderRadius: 8,
        background: props.disabled ? "#f5f5f5" : "#fff",
        cursor: props.disabled ? "default" : "pointer",
        fontSize: 13,
        color: props.disabled ? "#bbb" : "#333",
        ...(props.style ?? {}),
      }}
    />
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
