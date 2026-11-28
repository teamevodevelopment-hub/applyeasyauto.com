import { Check } from "lucide-react";
import Image from "next/image";
import { ROUTES, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Reveal } from "../motion/Reveal";
import { ButtonLink } from "../ui/Button";

export function YourStory({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).story;
  return (
    <section className="bg-surface py-20 sm:py-28" aria-labelledby="story-title">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <Reveal className="relative order-2 lg:order-1">
          <div className="relative overflow-hidden rounded-[1.75rem] shadow-[var(--shadow-float)]">
            <Image
              src="/images/driver-keys.jpg"
              alt={t.imageAlt}
              width={1400}
              height={1738}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="aspect-[4/4.4] w-full object-cover object-[50%_35%] sm:aspect-[4/4]"
            />
          </div>
          <div className="absolute -bottom-6 left-4 right-4 rounded-2xl bg-white/95 p-4 shadow-[var(--shadow-float)] ring-1 ring-line backdrop-blur sm:left-auto sm:right-[-1.5rem] sm:w-72 sm:p-5">
            <p className="text-[13px] font-semibold text-muted">{t.scaleTitle}</p>
            <div className="mt-3 h-2 rounded-full bg-gradient-to-r from-[#e2554a] via-[#f2b84b] to-[#2fa36b]" />
            <div className="mt-2 flex justify-between text-[11px] font-semibold text-muted">
              <span>300</span>
              <span>560</span>
              <span>660</span>
              <span>760</span>
              <span>900</span>
            </div>
            <p className="mt-2 text-[13px] text-body">{t.scaleNote}</p>
          </div>
        </Reveal>

        <div className="order-1 lg:order-2">
          <Reveal>
            <p className="text-sm font-bold tracking-[0.08em] text-brand-600 uppercase">{t.eyebrow}</p>
            <h2 id="story-title" className="mt-3 text-[2rem] leading-[1.1] font-extrabold sm:text-5xl sm:leading-[1.08]">
              {t.title}
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed sm:text-lg">{t.body}</p>
          </Reveal>
          <ul className="mt-8 space-y-5">
            {t.points.map((p, i) => (
              <li key={p.title}>
                <Reveal delay={0.06 * i} className="flex gap-4">
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-brand-600 text-white">
                    <Check className="size-4" strokeWidth={3} aria-hidden />
                  </span>
                  <div>
                    <p className="font-display text-lg font-bold text-ink">{p.title}</p>
                    <p className="mt-1 text-[15px] leading-relaxed">{p.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
          <Reveal delay={0.2}>
            <ButtonLink href={ROUTES[locale].apply} className="mt-9">
              {t.cta}
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
