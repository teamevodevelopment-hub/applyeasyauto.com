import { ArrowRight, Lightbulb } from "lucide-react";
import Image from "next/image";
import { BLOG_UI as t, type Block } from "@/content/blog";
import { ROUTES } from "@/i18n/config";
import { ButtonLink } from "../ui/Button";
import { headingId } from "./format";
import { RichText } from "./RichText";

export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-6 text-[17px] leading-[1.75] text-body">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "p":
            return <p key={i}><RichText text={b.text} /></p>;
          case "h2":
            return (
              <h2 key={i} id={headingId(b.text)} className="scroll-mt-28 pt-6 text-[1.6rem] leading-tight font-extrabold sm:text-3xl">
                {b.text}
              </h2>
            );
          case "ul":
            return (
              <ul key={i} className="space-y-3">
                {b.items.map((item) => (
                  <li key={item} className="relative pl-7">
                    <span className="absolute top-[0.7em] left-1 size-2 rounded-full bg-brand-500" aria-hidden />
                    <RichText text={item} />
                  </li>
                ))}
              </ul>
            );
          case "tip":
            return (
              <aside key={i} className="rounded-2xl bg-brand-50 p-5 ring-1 ring-brand-100 sm:p-6">
                <p className="flex items-center gap-2 font-display text-[17px] font-bold text-ink">
                  <span className="grid size-8 place-items-center rounded-lg bg-white text-brand-600 ring-1 ring-brand-100">
                    <Lightbulb className="size-4" aria-hidden />
                  </span>
                  {b.title}
                </p>
                <p className="mt-2 text-[16px] leading-relaxed"><RichText text={b.text} /></p>
              </aside>
            );
          case "table":
            return (
              <div key={i} className="overflow-x-auto rounded-2xl ring-1 ring-line">
                <table className={`w-full border-collapse ${b.head.length > 2 ? "min-w-[480px]" : ""} bg-white text-left text-[15px]`}>
                  {b.caption && <caption className="p-4 text-left text-sm text-muted">{b.caption}</caption>}
                  <thead className="bg-surface">
                    <tr>
                      {b.head.map((h) => (
                        <th key={h} scope="col" className="px-4 py-3 font-display font-bold text-ink">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, r) => (
                      <tr key={r} className="border-t border-line align-top">
                        {row.map((cell, c) =>
                          c === 0 ? (
                            <th key={c} scope="row" className="px-4 py-3 font-semibold text-ink">{cell}</th>
                          ) : (
                            <td key={c} className="px-4 py-3">{cell}</td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "image":
            return (
              <figure key={i} className="my-10">
                <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-surface ring-1 ring-line">
                  <Image src={b.src} alt={b.alt} fill sizes="(min-width: 768px) 704px, 100vw" className="object-cover" />
                </div>
                {b.caption && <figcaption className="mt-3 text-[14px] leading-relaxed text-muted">{b.caption}</figcaption>}
              </figure>
            );
          case "cta":
            return (
              <aside key={i} className="navy-glow relative my-10 overflow-hidden rounded-[1.5rem] p-6 sm:p-8">
                <div className="grid-lines pointer-events-none absolute inset-0 opacity-30" aria-hidden />
                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-display text-xl font-bold text-white">{t.ctaTitle}</p>
                    <p className="mt-1 text-[15px] text-white/70">{t.ctaBody}</p>
                  </div>
                  <ButtonLink href={ROUTES.en.apply} variant="light" size="md" className="shrink-0">
                    {t.cta} <ArrowRight className="size-4" aria-hidden />
                  </ButtonLink>
                </div>
              </aside>
            );
        }
      })}
    </div>
  );
}
