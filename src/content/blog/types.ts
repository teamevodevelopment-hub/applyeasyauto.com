import { z } from "zod";

/**
 * Article body blocks. Text may contain **bold** and [links](target).
 * Link targets can be tokens: {apply}, {rates}, {calculator}, {faq},
 * or {post:<id>} for another article, or a full https:// URL.
 */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "tip"; title: string; text: string }
  | { type: "table"; head: string[]; rows: string[][]; caption?: string }
  | { type: "image"; src: string; alt: string; caption?: string }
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
  /** Shown when there's no cover photo (and as the topic's mark). */
  cover: CoverIcon;
  /** Optional cover photo, in /public/blog/<id>/. */
  coverImage?: { src: string; alt: string };
  /** 1200 × 630 JPG for link previews, made from the cover by scripts/blog-images.mjs. */
  ogImage?: string;
  related: string[];
  en: PostCopy; // the blog is English-only
};

export const p = (text: string): Block => ({ type: "p", text });
export const h2 = (text: string): Block => ({ type: "h2", text });
export const ul = (...items: string[]): Block => ({ type: "ul", items });
export const tip = (title: string, text: string): Block => ({ type: "tip", title, text });
export const table = (head: string[], rows: string[][], caption?: string): Block => ({ type: "table", head, rows, caption });
export const cta = (): Block => ({ type: "cta" });

// ---------- Articles written elsewhere (ChatGPT) arrive as JSON ----------
// See docs/chatgpt-blog-prompt.md. Images are named, not pathed: "cover" means
// /public/blog/<id>/cover.webp. A JSON file that breaks these rules fails the build.

const richText = z.string().min(1);
const jsonBlock = z.discriminatedUnion("type", [
  z.object({ type: z.literal("p"), text: richText }),
  z.object({ type: z.literal("h2"), text: z.string().min(1).max(90) }),
  z.object({ type: z.literal("ul"), items: z.array(richText).min(2) }),
  z.object({ type: z.literal("tip"), title: z.string().min(1).max(80), text: richText }),
  z.object({ type: z.literal("table"), head: z.array(z.string()).min(2).max(4), rows: z.array(z.array(z.string())).min(1), caption: z.string().optional() }),
  z.object({ type: z.literal("image"), file: z.string().regex(/^[a-z0-9-]+$/), alt: z.string().min(5).max(160), caption: z.string().max(140).optional() }),
  z.object({ type: z.literal("cta") }),
]);

const jsonPost = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  published: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  draft: z.boolean().default(true),
  coverIcon: z.enum(["credit", "proposal", "newcomer", "term"]),
  coverImage: z.object({ file: z.string().regex(/^[a-z0-9-]+$/), alt: z.string().min(5).max(160) }).optional(),
  related: z.array(z.string()).max(3).default([]),
  title: z.string().min(20).max(80),
  description: z.string().min(80).max(180),
  category: z.string().min(2).max(40),
  body: z.array(jsonBlock).min(6),
});

/** Turn an article JSON file into a Post, resolving image names to /blog/<id>/<name>.webp. */
export function postFromJson(raw: unknown): Post {
  const j = jsonPost.parse(raw);
  const src = (file: string) => `/blog/${j.id}/${file}.webp`;
  return {
    id: j.id,
    published: j.published,
    updated: j.updated,
    draft: j.draft,
    cover: j.coverIcon,
    coverImage: j.coverImage && { src: src(j.coverImage.file), alt: j.coverImage.alt },
    ogImage: j.coverImage && `/blog/${j.id}/og.jpg`,
    related: j.related,
    en: {
      title: j.title,
      description: j.description,
      category: j.category,
      body: j.body.map((b): Block => (b.type === "image" ? { type: "image", src: src(b.file), alt: b.alt, caption: b.caption } : b)),
    },
  };
}
