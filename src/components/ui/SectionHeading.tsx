import { Reveal } from "../motion/Reveal";

export function SectionHeading({
  id,
  eyebrow,
  title,
  body,
  align = "center",
  tone = "light",
}: {
  id?: string;
  eyebrow?: string;
  title: React.ReactNode;
  body?: React.ReactNode;
  align?: "center" | "left";
  tone?: "light" | "dark";
}) {
  const centered = align === "center";
  return (
    <Reveal className={centered ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
      {eyebrow && (
        <p className={`text-sm font-bold tracking-[0.08em] uppercase ${tone === "dark" ? "text-brand-300" : "text-brand-600"}`}>{eyebrow}</p>
      )}
      <h2
        id={id}
        className={`mt-3 text-[2rem] leading-[1.1] font-extrabold sm:text-5xl sm:leading-[1.08] ${tone === "dark" ? "!text-white" : ""}`}
      >
        {title}
      </h2>
      {body && (
        <p className={`mt-4 text-[17px] leading-relaxed sm:text-lg ${tone === "dark" ? "text-white/70" : ""} ${centered ? "mx-auto max-w-2xl" : ""}`}>
          {body}
        </p>
      )}
    </Reveal>
  );
}
