import { CarFront, Check, MessageCircle, PhoneCall } from "lucide-react";
import { HOW_VIDEO } from "@/config/video";
import { ROUTES, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n";
import { Reveal } from "../motion/Reveal";
import { HowVideo } from "./HowVideo";
import { ButtonLink } from "../ui/Button";
import { SectionHeading } from "../ui/SectionHeading";

type H = Dictionary["how"];

function ChatPreview({ t }: { t: H }) {
  return (
    <div className="space-y-2.5 text-[13px]">
      <div className="flex items-end gap-2">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-500 text-white">
          <CarFront className="size-3.5" aria-hidden />
        </span>
        <p className="rounded-2xl rounded-bl-md bg-white/10 px-3 py-2 text-white/90">{t.chatQuestion}</p>
      </div>
      <p className="ml-auto w-fit rounded-2xl rounded-br-md bg-brand-500 px-3 py-2 font-semibold text-white">{t.chatAnswer}</p>
      <div className="flex items-end gap-2">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-500 text-white">
          <CarFront className="size-3.5" aria-hidden />
        </span>
        <p className="flex gap-1 rounded-2xl rounded-bl-md bg-white/10 px-3 py-3" aria-label={t.typing}>
          <span className="size-1.5 animate-blink rounded-full bg-white/80" />
          <span className="size-1.5 animate-blink rounded-full bg-white/80 [animation-delay:0.15s]" />
          <span className="size-1.5 animate-blink rounded-full bg-white/80 [animation-delay:0.3s]" />
        </p>
      </div>
    </div>
  );
}

function CallPreview({ t }: { t: H }) {
  return (
    <div className="rounded-xl bg-white/10 p-4 ring-1 ring-white/10">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-success-600 text-white">
          <PhoneCall className="size-5" aria-hidden />
        </span>
        <div>
          <p className="font-semibold text-white">{t.callTitle}</p>
          <p className="text-[13px] text-white/60">{t.callStatus}</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[12px] text-white/70">
        {t.callChips.map((c) => (
          <span key={c} className="rounded-lg bg-white/5 py-2">{c}</span>
        ))}
      </div>
    </div>
  );
}

function ApprovalPreview({ t }: { t: H }) {
  return (
    <div className="rounded-xl bg-white p-4 text-ink">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-semibold text-muted">{t.approvalLabel}</p>
        <span className="inline-flex items-center gap-1 rounded-full bg-success-50 px-2 py-0.5 text-[12px] font-semibold text-success-700">
          <Check className="size-3" strokeWidth={3} aria-hidden /> {t.approvalBadge}
        </span>
      </div>
      <p className="mt-2 font-display text-2xl font-extrabold">{t.approvalAmount}</p>
      <p className="text-[13px] text-body">{t.approvalNote}</p>
    </div>
  );
}

const ICONS = [MessageCircle, PhoneCall, CarFront];
const PREVIEWS = [ChatPreview, CallPreview, ApprovalPreview];

export function HowItWorks({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.how;
  const video = HOW_VIDEO[locale];
  return (
    <section id={dict.anchors.how} className="navy-glow relative overflow-hidden py-20 sm:py-28" aria-labelledby="how-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="how-title" tone="dark" eyebrow={t.eyebrow} title={t.title} body={t.body} />

        {video && (
          <Reveal className="mt-10 sm:mt-14">
            <HowVideo files={video} />
          </Reveal>
        )}

        <ol className="mt-12 grid gap-4 sm:mt-16 lg:grid-cols-3 lg:gap-5">
          {t.steps.map((step, i) => {
            const Icon = ICONS[i];
            const Preview = PREVIEWS[i];
            return (
              <li key={step.title} className="h-full">
                <Reveal delay={i * 0.08} className="flex h-full flex-col rounded-[var(--radius-card)] bg-white/[0.06] p-6 ring-1 ring-white/10 backdrop-blur sm:p-7">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-white font-display text-sm font-extrabold text-navy-950">{i + 1}</span>
                    <Icon className="size-5 text-brand-300" aria-hidden />
                  </div>
                  <h3 className="mt-5 text-xl font-bold !text-white">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/70">{step.body}</p>
                  <div className="mt-6 flex-1 content-end">
                    <Preview t={t} />
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>

        <Reveal className="mt-12 flex justify-center">
          <ButtonLink href={ROUTES[locale].apply} variant="light">
            {t.cta}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
