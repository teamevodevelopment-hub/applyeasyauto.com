import { ArrowRight, Newspaper } from "lucide-react";
import { site } from "@/config/site";
import { BLOG_BASE, BLOG_UI as t, postPath, publishedPosts, type CoverIcon } from "@/content/blog";
import { ROUTES } from "@/i18n/config";
import { PostCard } from "../blog/PostCard";
import { PostCover } from "../blog/PostCover";
import { FinalCta } from "../home/FinalCta";
import { Reveal } from "../motion/Reveal";
import { ButtonLink } from "../ui/Button";
import { SectionHeading } from "../ui/SectionHeading";

const TOPIC_ICONS: CoverIcon[] = ["credit", "proposal", "newcomer", "term"];

export function BlogIndexPage() {
  const posts = publishedPosts();
  const [latest, ...rest] = posts;
  // One or two cards sit as a pair; three or more fill a three-column grid.
  const fewer = rest.length < 3;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${site.url}${BLOG_BASE}#blog`,
        name: `${site.name} blog`,
        description: t.metaDescription,
        url: `${site.url}${BLOG_BASE}`,
        inLanguage: "en-CA",
        publisher: { "@type": "Organization", "@id": `${site.url}/#organization`, name: site.name, url: site.url },
        blogPost: posts.map((p) => ({
          "@type": "BlogPosting",
          headline: p.en.title,
          url: `${site.url}${postPath(p.id)}`,
          datePublished: `${p.published}T12:00:00Z`,
          dateModified: `${p.updated ?? p.published}T12:00:00Z`,
          ...(p.coverImage ? { image: `${site.url}${p.coverImage.src}` } : {}),
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: site.url },
          { "@type": "ListItem", position: 2, name: t.breadcrumb, item: `${site.url}${BLOG_BASE}` },
        ],
      },
    ],
  };

  return (
    <>
      <section className="hero-wash relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-20" aria-labelledby="blog-title">
        <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold tracking-[0.08em] text-brand-600 uppercase">{t.eyebrow}</p>
            <h1 id="blog-title" className="mt-4 text-[2.5rem] leading-[1.05] font-extrabold sm:text-6xl">{t.title}</h1>
            <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed sm:text-xl">{t.body}</p>
          </div>

          <div className="mt-12 sm:mt-16">
            {latest ? (
              // Not animated in: it's the first screen's largest image, so it should paint immediately.
              <PostCard post={latest} featured priority headingLevel="h2" />
            ) : (
              <Reveal className="mx-auto max-w-3xl rounded-[1.75rem] bg-white p-8 text-center shadow-[var(--shadow-float)] ring-1 ring-line sm:p-12">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                  <Newspaper className="size-7" aria-hidden />
                </span>
                <h2 className="mt-5 text-2xl font-extrabold sm:text-3xl">{t.emptyTitle}</h2>
                <p className="mx-auto mt-3 max-w-lg text-[17px] leading-relaxed">{t.emptyBody}</p>
                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                  <ButtonLink href={ROUTES.en.apply}>
                    {t.emptyApply} <ArrowRight className="size-4" aria-hidden />
                  </ButtonLink>
                  <ButtonLink href={ROUTES.en.rates} variant="secondary">
                    {t.emptyRates}
                  </ButtonLink>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {rest.length > 0 && (
        <section className="bg-white py-16 sm:py-24" aria-labelledby="all-posts">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 id="all-posts" className="text-3xl font-extrabold sm:text-4xl">{t.all}</h2>
            <ul className={`mt-8 grid gap-5 sm:grid-cols-2 ${fewer ? "" : "lg:grid-cols-3"}`}>
              {rest.map((post, i) => (
                <li key={post.id}>
                  <Reveal delay={Math.min(i % 3, 2) * 0.05} className="h-full">
                    <PostCard post={post} layout={fewer ? "pair" : "grid"} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="bg-surface py-16 sm:py-24" aria-labelledby="topics-title">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading id="topics-title" title={t.topicsTitle} />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.topics.map((topic, i) => (
              <li key={topic.title}>
                <Reveal delay={i * 0.05} className="h-full overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)] ring-1 ring-line">
                  <PostCover icon={TOPIC_ICONS[i]} className="aspect-[16/8]" />
                  <div className="p-5">
                    <h3 className="text-lg font-bold">{topic.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed">{topic.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="bg-surface">
        <FinalCta locale="en" />
      </div>
      {posts.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />}
    </>
  );
}
