/**
 * Article body blocks. Text may contain **bold** and [links](target).
 * Link targets can be tokens: {apply}, {rates}, {calculator}, {faq},
 * or {post:<id>} for another article.
 */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "tip"; title: string; text: string }
  | { type: "table"; head: string[]; rows: string[][]; caption?: string }
  | { type: "cta" };

export type PostCopy = {
  title: string;
  description: string;
  category: string;
  body: Block[];
};

export type CoverIcon = "credit" | "proposal" | "newcomer" | "term";

export type Post = {
  id: string;
  published: string; // ISO date
  updated?: string;
  /** Drafts are reachable by URL for preview (noindex) but never listed or put in the sitemap. */
  draft?: boolean;
  cover: CoverIcon;
  related: string[];
  en: PostCopy; // the blog is English-only
};

export const p = (text: string): Block => ({ type: "p", text });
export const h2 = (text: string): Block => ({ type: "h2", text });
export const ul = (...items: string[]): Block => ({ type: "ul", items });
export const tip = (title: string, text: string): Block => ({ type: "tip", title, text });
export const table = (head: string[], rows: string[][], caption?: string): Block => ({ type: "table", head, rows, caption });
export const cta = (): Block => ({ type: "cta" });
