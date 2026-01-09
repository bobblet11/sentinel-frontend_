import type { CSSProperties } from "react";

// Colors
export const colors = {
  primary: "#111",
  secondary: "#666",
  tertiary: "#999",
  border: "#eee",
  background: "#fff",
  error: "#b00020",
  
  // Verdict colors
  verdictTrue: { bg: "#e8f7ee", fg: "#1f7a3a" },
  verdictMixed: { bg: "#fff6d6", fg: "#8a6a00" },
  verdictFalse: { bg: "#fde7ea", fg: "#9b1c2f" },
  verdictMisleading: { bg: "#ffe7d6", fg: "#9a4b00" },
  verdictUnverified: { bg: "#eef1f5", fg: "#425466" },
  
  // Bias colors
  biasLeft: "#2d5bff",
  biasCenterLeft: "#6aa6ff",
  biasCenter: "#9aa3ad",
  biasCenterRight: "#f06d6d",
  biasRight: "#d11b1b",
  
  // Sentiment colors
  sentimentPositive: { background: "#e8f7ee", color: "#1f7a3a" },
  sentimentNegative: { background: "#fde7ea", color: "#9b1c2f" },
  sentimentNeutral: { background: "#eef1f5", color: "#425466" },
};

// Typography
export const typography = {
  title: { fontSize: 18, fontWeight: 900 } as CSSProperties,
  subtitle: { fontSize: 13, color: colors.secondary, marginBottom: 14 } as CSSProperties,
  sectionTitle: { fontSize: 12, fontWeight: 700, marginBottom: 6 } as CSSProperties,
  sectionBody: { fontSize: 12, color: colors.primary } as CSSProperties,
  cardTitle: { fontSize: 18, fontWeight: 900, lineHeight: 1.2 } as CSSProperties,
  cardSubtitle: { fontSize: 14, color: colors.tertiary, fontWeight: 600 } as CSSProperties,
  claimText: { fontWeight: 800, fontSize: 13, lineHeight: 1.25 } as CSSProperties,
  label: { fontSize: 12, fontWeight: 700, textTransform: "capitalize" } as CSSProperties,
  confidence: { fontSize: 12, color: colors.secondary, fontWeight: 600 } as CSSProperties,
};

// Containers
export const containers = {
  popup: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  } as CSSProperties,
  
  header: {
    marginBottom: 12,
    borderBottom: `1px solid ${colors.border}`,
    paddingBottom: 8,
  } as CSSProperties,
  
  main: {
    flex: 1,
    overflowY: "auto",
  } as CSSProperties,
  
  page: {
    padding: 12,
  } as CSSProperties,
  
  nav: {
    display: "flex",
    gap: 8,
    marginBottom: 12,
  } as CSSProperties,
};

// Buttons
export const buttons = {
  base: {
    cursor: "pointer",
    border: "none",
    borderRadius: 6,
    fontWeight: 600,
    fontSize: 13,
    padding: "8px 12px",
  } as CSSProperties,
  
  analyze: {
    padding: "8px 16px",
    borderRadius: 8,
    border: `1px solid ${colors.primary}`,
    background: colors.primary,
    color: colors.background,
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
    marginBottom: 8,
  } as CSSProperties,
  
  analyzeDisabled: {
    padding: "8px 16px",
    borderRadius: 8,
    border: `1px solid #ccc`,
    background: "#f5f5f5",
    color: "#999",
    fontSize: 12,
    fontWeight: 700,
    cursor: "not-allowed",
    marginBottom: 8,
  } as CSSProperties,
  
  tab: {
    base: (active: boolean) => ({
      flex: 1,
      padding: "6px 8px",
      borderRadius: 999,
      border: active ? "2px solid #111" : `1px solid ${colors.border}`,
      background: colors.background,
      color: colors.primary,
      fontSize: 12,
      fontWeight: active ? 700 : 600,
      cursor: "pointer",
    } as CSSProperties),
  },
};

// Cards
export const cards = {
  section: {
    border: `1px solid ${colors.border}`,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    background: colors.background,
  } as CSSProperties,
  
  article: {
    border: `1px solid ${colors.border}`,
    borderRadius: 16,
    padding: 16,
    background: colors.background,
  } as CSSProperties,
  
  claim: {
    border: `1px solid ${colors.border}`,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    background: colors.background,
  } as CSSProperties,
  
  indicator: {
    border: `1px solid ${colors.border}`,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    background: colors.background,
  } as CSSProperties,
};

// Icons
export const icons = {
  badge: (bg: string, fg: string) => ({
    width: 22,
    height: 22,
    borderRadius: 999,
    display: "grid" as const,
    placeItems: "center" as const,
    background: bg,
    color: fg,
    fontSize: 14,
    flex: "0 0 auto",
    marginTop: 2,
    fontWeight: 800,
  } as CSSProperties),
  
  headerBadge: (bg: string, fg: string) => ({
    width: 22,
    height: 22,
    borderRadius: 999,
    display: "grid" as const,
    placeItems: "center" as const,
    background: bg,
    color: fg,
    fontSize: 14,
    flex: "0 0 auto",
    marginTop: 2,
  } as CSSProperties),
  
  dropdown: {
    color: colors.secondary,
    fontSize: 18,
    marginTop: 2,
  } as CSSProperties,
};

// Pills/badges
export const pills = {
  verdict: (bg: string, fg: string) => ({
    background: bg,
    color: fg,
    padding: "4px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    textTransform: "capitalize" as const,
  } as CSSProperties),
  
  bias: (bg: string) => ({
    padding: "6px 12px",
    borderRadius: 999,
    fontWeight: 900,
    fontSize: 13,
    background: bg,
    color: colors.background,
  } as CSSProperties),
};

// Flex layouts
export const flex = {
  row: {
    display: "flex",
    alignItems: "center",
  } as CSSProperties,
  
  rowStart: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
  } as CSSProperties,
  
  column: {
    display: "flex",
    flexDirection: "column" as const,
    gap: 12,
  } as CSSProperties,
  
  spaceBetween: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  } as CSSProperties,
};

// Text styles
export const text = {
  title: {
    margin: 0,
    fontSize: 18,
  } as CSSProperties,
  
  subtitle: {
    margin: "4px 0 0",
    fontSize: 12,
    color: colors.secondary,
  } as CSSProperties,
  
  error: {
    margin: "0 8px 12px",
    fontSize: 12,
    color: colors.error,
  } as CSSProperties,
  
  label: {
    fontWeight: 800,
    color: colors.primary,
  } as CSSProperties,
  
  muted: {
    color: colors.secondary,
  } as CSSProperties,
  
  wordBreak: {
    wordBreak: "break-all" as const,
  } as CSSProperties,
};

// Bars/progress
export const bars = {
  base: {
    height: 10,
    borderRadius: 999,
    background: "#d5d6da",
    overflow: "hidden" as const,
    marginBottom: 14,
  } as CSSProperties,
  
  fill: (width: string | number) => ({
    height: "100%",
    width: typeof width === "number" ? `${width}%` : width,
    background: "#0b0b17",
  } as CSSProperties),
  
  political: {
    height: 42,
    borderRadius: 999,
    overflow: "hidden" as const,
    display: "flex",
    border: `1px solid ${colors.border}`,
    background: colors.background,
  } as CSSProperties,
};

// Buttons for expandable sections
export const expandButton = {
  base: {
    width: "100%",
    background: "transparent",
    border: "none",
    padding: 0,
    textAlign: "left" as const,
    cursor: "pointer",
  } as CSSProperties,
};

// Marker for political lean
export const marker = {
  label: (position: number) => ({
    position: "absolute" as const,
    left: `calc(${position}% - 52px)`,
    top: 0,
    background: "#6aa6ff",
    color: "white",
    fontWeight: 800,
    fontSize: 14,
    padding: "6px 12px",
    borderRadius: 999,
    whiteSpace: "nowrap" as const,
    boxShadow: "0 1px 0 rgba(0,0,0,0.06)",
  } as CSSProperties),
  
  pin: (position: number) => ({
    position: "absolute" as const,
    left: `calc(${position}% - 3px)`,
    top: 30,
    width: 6,
    height: 32,
    background: colors.background,
    borderRadius: 6,
    boxShadow: "0 0 0 2px rgba(0,0,0,0.08)",
  } as CSSProperties),
};

// List styles
export const list = {
  base: {
    margin: 0,
    paddingLeft: 18,
  } as CSSProperties,
  
  item: {
    marginBottom: 10,
  } as CSSProperties,
};

// Link styles
export const links = {
  external: {
    textDecoration: "none",
    color: "#8a8f98",
    fontSize: 18,
    padding: 6,
    borderRadius: 10,
  } as CSSProperties,
  
  disabled: {
    color: "#ccc",
    fontSize: 18,
    padding: 6,
  } as CSSProperties,
};
