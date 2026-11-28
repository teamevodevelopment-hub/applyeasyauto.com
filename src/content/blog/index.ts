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
 * below, add it to JSON_POSTS, add its slug to slugs.ts, and run
 * `node scripts/blog-images.mjs "<blogs folder>/articles/<id>"` to make the WebP photos
 * and the og.jpg link preview.
 */
const JSON_POSTS: unknown[] = [creditScoreNeeded, oacMeaning];

/** Every article, newest first. */
const ALL: Post[] = [badCredit, consumerProposal, newcomer, ...JSON_POSTS.map(postFromJson)].sort((a, b) => b.published.localeCompare(a.published));

export const allPosts = () => ALL;
export const publishedPosts = () => ALL.filter((p) => !p.draft);
export const postBySlug = (slug: string) => ALL.find((p) => BLOG_SLUGS[p.id] === slug);
export const postById = (id: string) => ALL.find((p) => p.id === id);

/** All reader-facing text of an article, for word counts and the feed. */
export function postText(post: Post): string {
  return post.en.body
    .map((b) => (b.type === "p" || b.type === "h2" ? b.text : b.type === "ul" ? b.items.join(" ") : b.type === "tip" ? `${b.title} ${b.text}` : b.type === "table" ? b.rows.flat().join(" ") : ""))
    .join(" ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*/g, "");
}

export const wordCount = (post: Post) => postText(post).split(/\s+/).filter(Boolean).length;

/** Estimated reading time in minutes (about 220 words a minute). */
export const readingMinutes = (post: Post) => Math.max(1, Math.round(wordCount(post) / 220));

/** Published articles to suggest after this one: its own picks first, then the newest others. */
export function relatedPosts(post: Post, count = 2): Post[] {
  const pool = post.draft ? ALL : publishedPosts();
  const picks = post.related.map(postById).filter((p): p is Post => !!p && pool.includes(p));
  const fill = pool.filter((p) => p.id !== post.id && !picks.includes(p));
  return [...picks, ...fill].slice(0, count);
}
