import { badCredit } from "./bad-credit";
import { consumerProposal } from "./consumer-proposal";
import { newcomer } from "./newcomer";
import { BLOG_SLUGS } from "./slugs";
import type { Post } from "./types";

export { BLOG_BASE, BLOG_SLUGS, postPath } from "./slugs";
export { BLOG_UI } from "./ui";
export type { Block, CoverIcon, Post, PostCopy } from "./types";

/** Every article, newest first. Add new ones here and in slugs.ts. */
const ALL: Post[] = [badCredit, consumerProposal, newcomer].sort((a, b) => b.published.localeCompare(a.published));

export const allPosts = () => ALL;
export const publishedPosts = () => ALL.filter((p) => !p.draft);
export const postBySlug = (slug: string) => ALL.find((p) => BLOG_SLUGS[p.id] === slug);
export const postById = (id: string) => ALL.find((p) => p.id === id);

/** Estimated reading time in minutes (about 220 words a minute). */
export function readingMinutes(post: Post): number {
  const text = post.en.body
    .map((b) => (b.type === "p" || b.type === "h2" ? b.text : b.type === "ul" ? b.items.join(" ") : b.type === "tip" ? `${b.title} ${b.text}` : b.type === "table" ? b.rows.flat().join(" ") : ""))
    .join(" ");
  return Math.max(1, Math.round(text.split(/\s+/).length / 220));
}
