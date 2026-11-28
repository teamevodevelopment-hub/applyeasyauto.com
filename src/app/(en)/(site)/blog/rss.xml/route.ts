import { site } from "@/config/site";
import { BLOG_BASE, BLOG_UI, postPath, publishedPosts } from "@/content/blog";

/** RSS feed of published articles, so feed readers and aggregators pick up new posts. */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rfc822 = (d: string) => new Date(`${d}T12:00:00Z`).toUTCString();

export function GET() {
  const posts = publishedPosts();
  const items = posts
    .map((p) => {
      const url = `${site.url}${postPath(p.id)}`;
      const image = p.coverImage ? `\n      <enclosure url="${site.url}${p.ogImage ?? p.coverImage.src}" type="${p.ogImage ? "image/jpeg" : "image/webp"}" length="0" />` : "";
      return `    <item>
      <title>${esc(p.en.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${esc(p.en.description)}</description>
      <category>${esc(p.en.category)}</category>
      <pubDate>${rfc822(p.published)}</pubDate>${image}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(`${site.name} blog`)}</title>
    <link>${site.url}${BLOG_BASE}</link>
    <description>${esc(BLOG_UI.metaDescription)}</description>
    <language>en-CA</language>
    <atom:link href="${site.url}${BLOG_BASE}/rss.xml" rel="self" type="application/rss+xml" />${posts[0] ? `\n    <lastBuildDate>${rfc822(posts[0].updated ?? posts[0].published)}</lastBuildDate>` : ""}
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
