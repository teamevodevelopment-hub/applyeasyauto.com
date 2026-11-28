import { CalendarCheck, Check, CreditCard, FileSearch, Hourglass, PiggyBank, SearchCheck, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Reveal } from "../motion/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

/** The usual car sale next to Back to Prime. */
export function PrimeContrast({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).prime.contrast;
  return (
    <section className="bg-white py-20 sm:py-28" aria-labelledby="contrast-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="contrast-title" eyebrow={t.eyebrow} title={t.title} body={t.body} />
        <div className="mt-12 grid gap-5 sm:mt-16 lg:grid-cols-2">
          <Reveal className="rounded-[1.75rem] bg-surface p-7 ring-1 ring-line sm:p-9">
            <h3 className="text-xl font-bold text-ink/70">{t.usual.title}</h3>
            <ul className="mt-6 space-y-4">
              {t.usual.items.map((item) => (
                <li key={item} className="flex gap-3 text-[16px] leading-relaxed">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-white text-muted ring-1 ring-line">
                    <X className="size-3.5" strokeWidth={3} aria-hidden />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.08} className="navy-glow relative overflow-hidden rounded-[1.75rem] p-7 shadow-[var(--shadow-float)] sm:p-9">
            <h3 className="text-xl font-bold !text-white">{t.ours.title}</h3>
            <ul className="mt-6 space-y-4">
              {t.ours.items.map((item) => (
                <li key={item} className="flex gap-3 text-[16px] leading-relaxed font-medium text-white/90">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-success-600 text-white">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/** Four steps from approved to prime. */
export function PrimePlan({ locale, id }: { locale: Locale; id: string }) {
  const t = getDictionary(locale).prime.plan;
  return (
    <section id={id} className="bg-surface py-20 sm:py-28" aria-labelledby="plan-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="plan-title" eyebrow={t.eyebrow} title={t.title} body={t.body} />
        <ol className="mt-12 grid gap-4 sm:mt-16 sm:grid-cols-2 lg:grid-cols-4">
          {t.steps.map((s, i) => {
            const last = i === t.steps.length - 1;
            return (
              <li key={s.title} className="relative">
                <Reveal delay={i * 0.07} className="flex h-full flex-col rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-line">
                  <span
                    className={`grid size-11 place-items-center rounded-full font-display text-lg font-extrabold ring-4 ring-white ${
                      last ? "bg-success-600 text-white" : "bg-brand-600 text-white"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <h3 className="mt-5 text-lg leading-snug font-bold">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed">{s.body}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

const HABIT_ICONS = [CalendarCheck, PiggyBank, FileSearch, SearchCheck, Hourglass, CreditCard];

/** The habits a specialist coaches. */
export function PrimeHabits({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).prime.habits;
  return (
    <section className="bg-white py-20 sm:py-28" aria-labelledby="habits-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="habits-title" eyebrow={t.eyebrow} title={t.title} body={t.body} />
        <ul className="mt-12 grid gap-4 sm:mt-16 sm:grid-cols-2 lg:grid-cols-3">
          {t.items.map((item, i) => {
            const Icon = HABIT_ICONS[i];
            return (
              <li key={item.title}>
                <Reveal delay={(i % 3) * 0.06} className="flex h-full flex-col rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-line">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg leading-snug font-bold">{item.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed">{item.body}</p>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** What we will and won't do: the honest limits of credit help. */
export function PrimePromise({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).prime.promise;
  return (
    <section className="bg-surface py-20 sm:py-28" aria-labelledby="promise-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="promise-title" eyebrow={t.eyebrow} title={t.title} />
        <div className="mt-12 grid gap-5 sm:mt-16 lg:grid-cols-2">
          {[
            { list: t.will, good: true },
            { list: t.wont, good: false },
          ].map(({ list, good }, i) => (
            <Reveal key={list.title} delay={i * 0.08} className="rounded-[1.75rem] bg-white p-7 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-9">
              <h3 className="text-xl font-bold">{list.title}</h3>
              <ul className="mt-6 divide-y divide-line">
                {list.items.map((item) => (
                  <li key={item} className="flex gap-3 py-3.5 text-[16px] leading-relaxed first:pt-0 last:pb-0">
                    <span
                      className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${
                        good ? "bg-success-50 text-success-700" : "bg-navy-950 text-white"
                      }`}
                    >
                      {good ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <X className="size-3.5" strokeWidth={3} aria-hidden />}
                    </span>
                    <span className="text-ink">{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
