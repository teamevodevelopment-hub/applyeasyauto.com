import { HeartHandshake, Lock, Scale, Truck } from "lucide-react";
import Image from "next/image";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Reveal } from "../motion/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

const ICONS = [HeartHandshake, Scale, Lock, Truck];

export function WhyUs({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).why;
  return (
    <section className="bg-surface py-20 sm:py-28" aria-labelledby="why-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="why-title" eyebrow={t.eyebrow} title={t.title} body={t.body} />

        <div className="mt-12 grid gap-5 sm:mt-16 lg:grid-cols-[1.1fr_1fr]">
          <Reveal className="relative min-h-[380px] overflow-hidden rounded-[1.75rem] shadow-[var(--shadow-card)]">
            <Image
              src="/images/self-employed-truck.jpg"
              alt={t.imageAlt}
              fill
              sizes="(min-width: 1024px) 600px, 100vw"
              className="object-cover object-[50%_30%]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/85 via-navy-950/40 to-transparent p-6 pt-24 sm:p-8 sm:pt-32">
              <p className="font-display text-2xl leading-tight font-bold text-white sm:text-3xl">{t.imageTitle}</p>
              <p className="mt-2 max-w-md text-[15px] text-white/80">{t.imageBody}</p>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {t.items.map(({ title, body }, i) => {
              const Icon = ICONS[i];
              return (
                <Reveal key={title} delay={i * 0.06} className="rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-line/70">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed">{body}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
