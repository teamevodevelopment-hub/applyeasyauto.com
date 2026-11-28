import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { BLOG_UI as t, postPath, readingMinutes, type Post } from "@/content/blog";
import { fmt } from "@/i18n/config";
import { formatDate } from "./format";
import { PostCover } from "./PostCover";

// The image's real rendered width in each layout, so phones and laptops don't download oversized photos.
const SIZES = {
  featured: "(min-width: 1152px) 570px, (min-width: 1024px) 50vw, 100vw",
  grid: "(min-width: 1152px) 350px, (min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw",
  pair: "(min-width: 1152px) 530px, (min-width: 640px) 48vw, 100vw",
};

export function PostCard({
  post,
  featured = false,
  layout = featured ? "featured" : "grid",
  priority = false,
  headingLevel = "h3",
}: {
  post: Post;
  featured?: boolean;
  layout?: keyof typeof SIZES;
  /** Load the photo first: for a card in the first screen, where it's the largest image. */
  priority?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const c = post.en;
  return (
    <Link
      href={postPath(post.id)}
      className={`group grid h-full overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)] ring-1 ring-line transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] ${
        featured ? "lg:grid-cols-[1.1fr_1fr]" : "grid-rows-[auto_1fr]"
      }`}
    >
      <PostCover icon={post.cover} image={post.coverImage} label={c.category} priority={priority} sizes={SIZES[layout]} className={featured ? "lg:aspect-auto lg:h-full lg:min-h-[22rem]" : ""} />
      <div className={`flex flex-col ${featured ? "p-6 sm:p-9" : "p-6"}`}>
        <p className="text-[13px] font-semibold text-muted">
          <time dateTime={post.updated ?? post.published}>{formatDate(post.updated ?? post.published)}</time> · {fmt(t.minRead, { n: readingMinutes(post) })}
        </p>
        <Heading className={`mt-2 font-extrabold group-hover:text-brand-700 ${featured ? "text-2xl leading-tight sm:text-[2rem]" : "text-xl leading-snug"}`}>{c.title}</Heading>
        <p className={`mt-3 leading-relaxed ${featured ? "text-[17px]" : "line-clamp-3 text-[15px]"}`}>{c.description}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 font-display text-[15px] font-bold text-brand-600">
          {t.readMore} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
