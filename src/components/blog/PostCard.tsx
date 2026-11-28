import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { BLOG_UI as t, postPath, readingMinutes, type Post } from "@/content/blog";
import { fmt } from "@/i18n/config";
import { formatDate } from "./format";
import { PostCover } from "./PostCover";

export function PostCard({ post, featured = false }: { post: Post; featured?: boolean }) {
  const c = post.en;
  return (
    <Link
      href={postPath(post.id)}
      className={`group grid h-full overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)] ring-1 ring-line transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] ${
        featured ? "lg:grid-cols-[1.1fr_1fr]" : "grid-rows-[auto_1fr]"
      }`}
    >
      <PostCover icon={post.cover} image={post.coverImage} label={c.category} className={featured ? "lg:aspect-auto lg:h-full" : ""} />
      <div className={`flex flex-col ${featured ? "p-6 sm:p-9" : "p-6"}`}>
        <p className="text-[13px] font-semibold text-muted">
          {formatDate(post.published)} · {fmt(t.minRead, { n: readingMinutes(post) })}
        </p>
        <h3 className={`mt-2 font-extrabold group-hover:text-brand-700 ${featured ? "text-2xl leading-tight sm:text-[2rem]" : "text-xl leading-snug"}`}>{c.title}</h3>
        <p className={`mt-3 leading-relaxed ${featured ? "text-[17px]" : "line-clamp-3 text-[15px]"}`}>{c.description}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 font-display text-[15px] font-bold text-brand-600">
          {t.readMore} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
