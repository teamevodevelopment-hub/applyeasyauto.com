import { ArrowRight, Phone } from "lucide-react";
import { sitePhone } from "@/config/site";
import { ROUTES, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Reveal } from "../motion/Reveal";
import { ButtonLink, buttonClass } from "../ui/Button";

export function FinalCta({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).final;
  return (
    <section className="bg-surface px-4 pb-20 sm:px-8 sm:pb-28" aria-labelledby="final-title">
      <Reveal className="navy-glow relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] px-6 py-16 text-center sm:px-12 sm:py-20">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="relative">
          <h2 id="final-title" className="mx-auto max-w-3xl text-[2rem] leading-[1.1] font-extrabold !text-white sm:text-5xl">
            {t.title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-white/70 sm:text-lg">{t.body}</p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <ButtonLink href={ROUTES[locale].apply} variant="light">
              {t.cta} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            {sitePhone && (
              <a href={`tel:${sitePhone.replace(/[^\d+]/g, "")}`} className={buttonClass("ghost", "lg", "text-white hover:bg-white/10 hover:text-white")}>
                <Phone className="size-4" aria-hidden /> {sitePhone}
              </a>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
