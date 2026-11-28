import { LENDERS, type Lender } from "@/config/lenders";
import { fmt, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Reveal } from "../motion/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

function Pill({ lender, locale }: { lender: Lender; locale: Locale }) {
  return (
    <li className="flex h-16 shrink-0 items-center gap-3 rounded-2xl bg-white px-4 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)] sm:h-[4.5rem] sm:px-5">
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny static logos; next/image adds nothing here */}
      <img src={lender.logo} alt="" width={48} height={40} fetchPriority="low" decoding="async" className="h-8 w-auto max-w-14 object-contain sm:h-9" />
      <span className="text-sm font-bold whitespace-nowrap text-ink sm:text-[15px]">{lender.name[locale]}</span>
    </li>
  );
}

/** One endlessly scrolling row. The list is rendered twice so the loop is seamless; the copy is hidden from screen readers. */
function Row({ lenders, locale, reverse, duration }: { lenders: Lender[]; locale: Locale; reverse?: boolean; duration: number }) {
  return (
    <div className="marquee-mask overflow-hidden py-1.5">
      <div className="marquee" data-reverse={reverse || undefined} style={{ ["--marquee-duration" as string]: `${duration}s` }}>
        <ul className="flex gap-3 pr-3">
          {lenders.map((x) => (
            <Pill key={x.id} lender={x} locale={locale} />
          ))}
        </ul>
        <ul className="marquee-clone flex gap-3 pr-3" aria-hidden>
          {lenders.map((x) => (
            <Pill key={x.id} lender={x} locale={locale} />
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Lenders({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).rates.lenders;
  const half = Math.ceil(LENDERS.length / 2);
  return (
    <section id="lenders" className="navy-glow relative scroll-mt-20 overflow-hidden py-20 sm:py-28" aria-labelledby="lenders-title">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-30" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="lenders-title" tone="dark" eyebrow={t.eyebrow} title={fmt(t.title, { count: LENDERS.length })} body={t.body} />
      </div>
      <Reveal className="marquee-wrap relative mx-auto mt-12 max-w-[96rem] space-y-3 sm:mt-16">
        <Row lenders={LENDERS.slice(0, half)} locale={locale} duration={42} />
        <Row lenders={LENDERS.slice(half)} locale={locale} duration={38} reverse />
      </Reveal>
      <p className="relative mx-auto mt-10 max-w-3xl px-5 text-center text-[13px] leading-relaxed text-white/50">{t.note}</p>
    </section>
  );
}
