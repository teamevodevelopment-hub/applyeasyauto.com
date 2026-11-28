import { FileText, Home, IdCard, Landmark, ShieldCheck } from "lucide-react";
import Image from "next/image";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Reveal } from "../motion/Reveal";

const ICONS = [IdCard, FileText, Home, Landmark, ShieldCheck];

export function Documents({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.docs;
  return (
    <section id={dict.anchors.documents} className="bg-white py-20 sm:py-28" aria-labelledby="docs-title">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <Reveal>
            <p className="text-sm font-bold tracking-[0.08em] text-brand-600 uppercase">{t.eyebrow}</p>
            <h2 id="docs-title" className="mt-3 text-[2rem] leading-[1.1] font-extrabold sm:text-5xl sm:leading-[1.08]">
              {t.title}
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed sm:text-lg">{t.body}</p>
          </Reveal>
          <ul className="mt-8 divide-y divide-line rounded-[var(--radius-card)] bg-surface ring-1 ring-line">
            {t.items.map(({ title, body }, i) => {
              const Icon = ICONS[i];
              return (
                <li key={title}>
                  <Reveal delay={i * 0.05} className="flex gap-4 p-5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand-600 ring-1 ring-line">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div>
                      <p className="font-display font-bold text-ink">{title}</p>
                      <p className="mt-0.5 text-[15px] leading-relaxed">{body}</p>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>

        <Reveal className="relative">
          <div className="overflow-hidden rounded-[1.75rem] shadow-[var(--shadow-float)]">
            <Image
              src="/images/applying-on-phone.jpg"
              alt={t.imageAlt}
              width={1400}
              height={1738}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="aspect-[4/4.6] w-full object-cover object-[60%_50%]"
            />
          </div>
          <div className="absolute top-6 left-4 rounded-2xl bg-white/95 px-4 py-3 shadow-[var(--shadow-float)] ring-1 ring-line backdrop-blur sm:-left-6">
            <p className="text-[13px] font-semibold text-muted">{t.timeLabel}</p>
            <p className="font-display text-2xl font-extrabold text-ink">{t.timeValue}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
