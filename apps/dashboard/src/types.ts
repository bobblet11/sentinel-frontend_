export type Lean = "Left" | "Center-Left" | "Center" | "Center-Right" | "Right" | "Unknown";

export type ArticleRow = {
  id: string;
  title: string;
  outlet: string;
  url: string;
  topic: string;          // e.g. "Climate", "Elections"
  leaning: Lean;          // derived from your extension output
  trustScore: number;     // 0-100
  publishedAt: string;    // ISO
};
