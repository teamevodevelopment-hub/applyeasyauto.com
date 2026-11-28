import { ArrowRight, ChevronRight, Eye, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { site } from "@/config/site";
import { BLOG_BASE, BLOG_UI as t, postById, postBySlug, postPath, readingMinutes, type Post } from "@/content/blog";
import { ROUTES, fmt } from "@/i18n/config";
import { ArticleBody } from "../blog/ArticleBody";
import { formatDate, headingId } from "../blog/format";
import { PostCard } from "../blog/PostCard";
import { PostCover } from "../blog/PostCover";
import { FinalCta } from "../home/FinalCta";
import { ButtonLink } from "../ui/Button";

export function BlogPostPage({ slug }: { slug: string }) {
  const post = postBySlug(slug);
  if (!post) notFound();
  const c = post.en;
  const headings = c.body.flatMap((b) => (b.type === "h2" ? [b.text] : []));
  const related = post.related
    .map(postById)
    .filter((p): p is Post => !!p && (post.draft || !p.draft))
    .slice(0, 2);
  const url = `${site.url}${postPath(post.id)}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: c.title,
      description: c.description,
      inLanguage: "en-CA",
      datePublished: post.published,
      dateModified: post.updated ?? post.published,
      mainEntityOfPage: url,
      ...(post.coverImage ? { image: `${site.url}${post.coverImage.src}` } : {}),
      author: { "@type": "Organization", name: site.name, url: site.url },
      publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: `${site.url}/brand/easyauto-logo.png` } },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: site.name, item: site.url },
        { "@type": "ListItem", position: 2, name: t.breadcrumb, item: `${site.url}${BLOG_BASE}` },
        { "@type": "ListItem", position: 3, name: c.title, item: url },
      ],
    },
  ];

  return (
    <>
      <header className="hero-wash relative overflow-hidden pt-28 pb-10 sm:pt-36 sm:pb-14">
        <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          {post.draft && (
            <p className="mb-6 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-[14px] font-semibold text-amber-900 ring-1 ring-amber-200">
              <Eye className="mt-0.5 size-4 shrink-0" aria-hidden /> {t.draft}
            </p>
          )}
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-muted">
              <li><Link href={BLOG_BASE} className="hover:text-brand-700">{t.breadcrumb}</Link></li>
              <li aria-hidden><ChevronRight className="size-4" /></li>
              <li className="text-brand-700">{c.category}</li>
            </ol>
          </nav>
          <h1 className="mt-4 max-w-4xl text-[2.1rem] leading-[1.1] font-extrabold sm:text-5xl lg:text-[3.25rem]">{c.title}</h1>
          <p className="mt-5 max-w-3xl text-[17px] leading-relaxed sm:text-xl sm:leading-relaxed">{c.description}</p>
          <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-ink/70">
            <span className="inline-flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-full bg-brand-600 font-display text-[11px] font-extrabold text-white">eA</span>
              {t.by}
            </span>
            <span aria-hidden>·</span>
            <time dateTime={post.updated ?? post.published}>{formatDate(post.updated ?? post.published)}</time>
            <span aria-hidden>·</span>
            <span>{fmt(t.minRead, { n: readingMinutes(post) })}</span>
          </p>
        </div>
      </header>

      <div className="bg-white pb-16 sm:pb-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <PostCover icon={post.cover} image={post.coverImage} label={c.category} size="hero" priority className="-mt-2 sm:mt-0" />

          <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
            <article className="min-w-0 max-w-[44rem]">
              <ArticleBody blocks={c.body} />
              <p className="mt-12 rounded-2xl bg-surface p-5 text-[14px] leading-relaxed text-muted ring-1 ring-line">{t.disclaimer}</p>
            </article>

            <aside className="hidden lg:block">
              <div className="sticky top-28 space-y-5">
                {headings.length > 0 && (
                  <nav aria-label={t.onThisPage} className="rounded-2xl bg-surface p-5 ring-1 ring-line">
                    <p className="text-[13px] font-bold tracking-[0.06em] text-ink uppercase">{t.onThisPage}</p>
                    <ol className="mt-3 space-y-1">
                      {headings.map((h) => (
                        <li key={h}>
                          <a href={`#${headingId(h)}`} className="block rounded-lg px-2 py-1.5 text-[14px] leading-snug font-semibold text-body hover:bg-white hover:text-brand-700">
                            {h}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}
                <div className="navy-glow relative overflow-hidden rounded-2xl p-5">
                  <p className="font-display text-lg font-bold text-white">{t.sideTitle}</p>
                  <p className="mt-1.5 flex gap-2 text-[14px] leading-snug text-white/70">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand-300" aria-hidden /> {t.sideBody}
                  </p>
                  <ButtonLink href={ROUTES.en.apply} variant="light" size="md" className="mt-4 w-full">
                    {t.cta} <ArrowRight className="size-4" aria-hidden />
                  </ButtonLink>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="bg-surface pt-16 pb-4 sm:pt-24" aria-labelledby="related-title">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 id="related-title" className="text-3xl font-extrabold">{t.related}</h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2">
              {related.map((p) => (
                <li key={p.id}><PostCard post={p} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <div className="bg-surface pt-12">
        <FinalCta locale="en" />
      </div>
      {!post.draft && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
    </>
  );
}
