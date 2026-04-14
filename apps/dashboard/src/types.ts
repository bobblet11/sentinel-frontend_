export type Lean = "Left" | "Center-Left" | "Center" | "Center-Right" | "Right" | "Unknown";

export type ArticleRow = {
  id: string;
  title: string;
  outlet: string;
  url: string;
  leaning: Lean;
  trustScore: number;     // 0-100
  publishedAt: string;    // ISO
};

export type ArticlesResponse = {
  articles: ArticleRow[];
  total: number;
  page: number;
  pages: number;
};
