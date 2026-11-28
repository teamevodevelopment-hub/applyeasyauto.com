import { CalendarRange, CarFront, TrendingUp, Wallet } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Reveal } from "../motion/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

const ICONS = [TrendingUp, CarFront, CalendarRange, Wallet];

export function RateFactors({ locale, id }: { locale: Locale; id: string }) {
  const t = getDictionary(locale).rates.factors;
  return (
    <section id={id} className="scroll-mt-24 bg-white py-20 sm:py-28" aria-labelledby="factors-title">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="factors-title" align="left" eyebrow={t.eyebrow} title={t.title} body={t.body} />
        </div>
        <ol className="grid gap-4 sm:grid-cols-2">
          {t.items.map((item, i) => {
            const Icon = ICONS[i];
            return (
              <li key={item.title}>
                <Reveal delay={i * 0.06} className="h-full rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-extrabold text-brand-600 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="grid size-10 place-items-center rounded-xl bg-white text-brand-600 shadow-sm ring-1 ring-line">
                      <Icon className="size-5" aria-hidden />
                    </span>
                  </div>
                  <h3 className="mt-6 text-xl font-bold">{item.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed">{item.body}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
