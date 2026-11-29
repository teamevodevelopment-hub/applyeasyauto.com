import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { BLOG_BASE, postPath, publishedPosts } from "@/content/blog";
import { LOCALES, ROUTES, type PageKey } from "@/i18n/config";

const PRIORITY: Record<PageKey, number> = { home: 1, apply: 0.9, rates: 0.8, privacy: 0.3, terms: 0.3, prime: 0.8, contact: 0.5 };

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = Object.keys(ROUTES.en) as PageKey[];
  // The blog is English-only. Published articles only; drafts stay out of the sitemap.
  const posts = publishedPosts();
  const blog = [
    { url: `${site.url}${BLOG_BASE}`, lastModified: posts[0] && (posts[0].updated ?? posts[0].published), changeFrequency: "weekly" as const, priority: 0.7 },
    ...posts.map((post) => ({
      url: `${site.url}${postPath(post.id)}`,
      lastModified: post.updated ?? post.published,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      images: post.coverImage ? [`${site.url}${post.coverImage.src}`] : undefined,
    })),
  ];
  return [...blog, ...LOCALES.flatMap((locale) =>
    pages.map((page) => ({
      url: `${site.url}${ROUTES[locale][page] === "/" ? "" : ROUTES[locale][page]}`,
      changeFrequency: page === "home" ? ("weekly" as const) : ("monthly" as const),
      priority: PRIORITY[page],
      alternates: {
        languages: {
          "en-CA": `${site.url}${ROUTES.en[page] === "/" ? "" : ROUTES.en[page]}`,
          "fr-CA": `${site.url}${ROUTES.fr[page]}`,
        },
      },
    })),
  )];
}
