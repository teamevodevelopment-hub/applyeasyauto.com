import { CalendarRange, CarFront, PiggyBank, TrendingUp, UserPlus } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Reveal } from "../motion/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

const ICONS = [PiggyBank, CalendarRange, CarFront, UserPlus, TrendingUp];

export function LowerYourRate({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).rates.lower;
  return (
    <section className="bg-white py-20 sm:py-28" aria-labelledby="lower-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="lower-title" eyebrow={t.eyebrow} title={t.title} body={t.body} />
        <ol className="mt-12 grid gap-4 sm:mt-16 sm:grid-cols-2 lg:grid-cols-5">
          {t.items.map((item, i) => {
            const Icon = ICONS[i];
            return (
              <li key={item.title} className={i === 4 ? "sm:col-span-2 lg:col-span-1" : ""}>
                <Reveal delay={i * 0.05} className="flex h-full flex-col rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-line">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg leading-snug font-bold">{item.title}</h3>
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
