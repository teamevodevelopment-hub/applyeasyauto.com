import { CalendarRange, Plane, RefreshCcw, TrendingUp, type LucideIcon } from "lucide-react";
import Image from "next/image";
import type { CoverIcon } from "@/content/blog";

const ICONS: Record<CoverIcon, LucideIcon> = { credit: TrendingUp, proposal: RefreshCcw, newcomer: Plane, term: CalendarRange };
// Each topic gets its own light position so covers feel related but distinct.
const GLOW: Record<CoverIcon, string> = {
  credit: "radial-gradient(60% 80% at 15% 10%, rgb(31 95 196 / 0.6), transparent 70%)",
  proposal: "radial-gradient(60% 80% at 85% 15%, rgb(22 146 75 / 0.35), transparent 70%), radial-gradient(50% 60% at 10% 100%, rgb(31 95 196 / 0.45), transparent 70%)",
  newcomer: "radial-gradient(70% 80% at 50% 0%, rgb(74 131 222 / 0.55), transparent 70%)",
  term: "radial-gradient(60% 80% at 90% 90%, rgb(74 131 222 / 0.5), transparent 70%), radial-gradient(40% 50% at 10% 10%, rgb(31 95 196 / 0.4), transparent 70%)",
};

/** Cover for an article: its photo when it has one, otherwise the topic's mark on the brand navy. */
export function PostCover({
  icon,
  label,
  image,
  size = "card",
  priority = false,
  sizes,
  className = "",
}: {
  icon: CoverIcon;
  label?: string;
  image?: { src: string; alt: string };
  size?: "card" | "hero";
  priority?: boolean;
  /** Overrides the default responsive sizes, for layouts where the card is narrower or wider. */
  sizes?: string;
  className?: string;
}) {
  const Icon = ICONS[icon];
  const hero = size === "hero";
  if (image) {
    return (
      <div className={`relative isolate overflow-hidden bg-navy-950 ${hero ? "aspect-[4/3] rounded-[1.5rem] sm:aspect-[16/7] sm:rounded-[1.75rem]" : "aspect-[16/9]"} ${className}`}>
        <Image
          src={image.src}
          alt={hero ? image.alt : ""}
          fill
          priority={priority}
          sizes={sizes ?? (hero ? "(min-width: 1152px) 1088px, 100vw" : "(min-width: 1024px) 560px, 100vw")}
          className="object-cover"
        />
        {label && (
          <span className={`absolute rounded-full bg-navy-950/60 font-semibold text-white ring-1 ring-white/20 backdrop-blur ${hero ? "top-7 left-7 px-3.5 py-1.5 text-sm sm:top-10 sm:left-10" : "top-5 left-5 px-2.5 py-1 text-[12px]"}`}>
            {label}
          </span>
        )}
      </div>
    );
  }
  return (
    <div
      className={`relative isolate overflow-hidden bg-navy-950 ${hero ? "aspect-[4/3] rounded-[1.5rem] sm:aspect-[16/7] sm:rounded-[1.75rem]" : "aspect-[16/9]"} ${className}`}
      style={{ backgroundImage: GLOW[icon] }}
      aria-hidden
    >
      <div className="grid-lines absolute inset-0 opacity-40 [mask-image:none]" />
      <div className={`absolute rounded-full border border-white/10 ${hero ? "-right-16 -bottom-24 size-96" : "-right-10 -bottom-16 size-56"}`} />
      <div className={`absolute rounded-full border border-white/10 ${hero ? "-right-4 -bottom-12 size-64" : "-right-2 -bottom-8 size-36"}`} />
      <div className={`absolute inset-0 flex flex-col justify-between ${hero ? "p-7 sm:p-10" : "p-5"}`}>
        {label ? <span className={`w-fit rounded-full bg-white/10 font-semibold text-white ring-1 ring-white/15 backdrop-blur ${hero ? "px-3.5 py-1.5 text-sm" : "px-2.5 py-1 text-[12px]"}`}>
          {label}
        </span> : <span />}
        <span className={`grid place-items-center self-end rounded-2xl bg-white/10 text-white ring-1 ring-white/20 backdrop-blur ${hero ? "size-24 sm:size-28" : "size-14"}`}>
          <Icon className={hero ? "size-11 sm:size-12" : "size-7"} strokeWidth={1.6} />
        </span>
      </div>
    </div>
  );
}
