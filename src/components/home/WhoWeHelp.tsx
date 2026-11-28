import { ArrowUpRight, Briefcase, Bike, Globe2, RotateCcw, Sprout, TrendingUp } from "lucide-react";
import Link from "next/link";
import { ROUTES, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Reveal } from "../motion/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

const ITEMS = [
  { query: "?credit=poor", Icon: TrendingUp },
  { query: "?credit=none", Icon: Sprout },
  { query: "?credit=none&newcomer=1", Icon: Globe2 },
  { query: "?credit=proposal", Icon: RotateCcw },
  { query: "?employment=self-employed", Icon: Briefcase },
  { query: "?employment=gig", Icon: Bike },
];

export function WhoWeHelp({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).who;
  return (
    <section id={getDictionary(locale).anchors.who} className="relative bg-white py-20 sm:py-28" aria-labelledby="who-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="who-title"
          eyebrow={t.eyebrow}
          title={<>{t.titleA} <span className="text-brand-600">{t.titleB}</span></>}
          body={t.body}
        />

        <div className="mt-12 grid gap-4 sm:mt-16 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {ITEMS.map(({ query, Icon }, i) => {
            const item = t.items[i];
            return (
              <Reveal key={query} delay={(i % 3) * 0.06}>
                <Link
                  href={`${ROUTES[locale].apply}${query}`}
                  className="group flex h-full flex-col rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line transition-[background-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-[var(--shadow-card)] hover:ring-brand-200 sm:p-7"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-line transition-colors group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600">
                      <Icon className="size-[22px]" aria-hidden />
                    </span>
                    <ArrowUpRight className="size-5 text-muted transition-[color,transform] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-600" aria-hidden />
                  </div>
                  <h3 className="mt-5 text-xl font-bold">{item.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed">{item.body}</p>
                  <span className="mt-5 pt-1 text-sm font-semibold text-brand-600">{t.cta}</span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
