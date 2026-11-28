import { badCredit } from "./bad-credit";
import { consumerProposal } from "./consumer-proposal";
import { newcomer } from "./newcomer";
import creditScoreNeeded from "./posts/credit-score-needed.json";
import oacMeaning from "./posts/oac-meaning.json";
import { BLOG_SLUGS } from "./slugs";
import { postFromJson, type Post } from "./types";

export { BLOG_BASE, BLOG_SLUGS, postPath } from "./slugs";
export { BLOG_UI } from "./ui";
export type { Block, CoverIcon, Post, PostCopy } from "./types";

/**
 * Articles written with ChatGPT (docs/chatgpt-blog-prompt.md) live in ./posts/<id>.json,
 * with their images in /public/blog/<id>/. To add one: save the JSON there, import it
 * below, add it to JSON_POSTS, and add its slug to slugs.ts.
 */
const JSON_POSTS: unknown[] = [creditScoreNeeded, oacMeaning];

/** Every article, newest first. */
const ALL: Post[] = [badCredit, consumerProposal, newcomer, ...JSON_POSTS.map(postFromJson)].sort((a, b) => b.published.localeCompare(a.published));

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
