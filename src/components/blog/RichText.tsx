import Link from "next/link";
import { resolveHref } from "./format";

/** Renders **bold** and [label](target) inside article text. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        const bold = part.match(/^\*\*(.+)\*\*$/);
        if (bold) return <strong key={i} className="font-bold text-ink">{bold[1]}</strong>;
        const link = part.match(/^\[(.+)\]\((.+)\)$/);
        if (link) {
          const href = resolveHref(link[2]);
          if (!href) return <span key={i}>{link[1]}</span>;
          const cls = "font-semibold text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-700";
          return href.startsWith("/") ? (
            <Link key={i} href={href} className={cls}>{link[1]}</Link>
          ) : (
            <a key={i} href={href} className={cls} rel="noopener">{link[1]}</a>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}
