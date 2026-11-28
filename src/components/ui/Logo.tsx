"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Set when the logo navigates to another page, so the new page opens at the top. */
let topOnArrival: string | null = null;

const toTop = (smooth: boolean) => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, left: 0, behavior: smooth && !reduced ? "smooth" : "instant" });
};

/**
 * The logo always lands at the very top of the homepage. Next's own scroll on
 * navigation can stop partway down (or not move at all on the same page), so
 * the logo handles it: same page → scroll up; other page → open at the top.
 */
export function Logo({
  variant = "color",
  className = "h-8 w-auto",
  priority = false,
  href = "/",
  label = "easyAuto home",
}: {
  variant?: "color" | "white";
  className?: string;
  priority?: boolean;
  href?: string;
  label?: string;
}) {
  const pathname = usePathname();

  useEffect(() => {
    if (topOnArrival !== null && pathname === topOnArrival) {
      topOnArrival = null;
      toTop(false);
    }
  }, [pathname]);

  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // new tab etc.
    if (pathname === href) {
      e.preventDefault();
      if (window.location.hash) window.history.replaceState(window.history.state, "", href);
      toTop(true);
    } else {
      topOnArrival = href;
    }
  };

  return (
    <Link href={href} aria-label={label} scroll={false} onClick={onClick} className="inline-flex shrink-0 items-center">
      <Image
        src={variant === "white" ? "/brand/easyauto-logo-white.png" : "/brand/easyauto-logo.png"}
        alt="easyAuto"
        width={1025}
        height={328}
        // Shown at most 36px tall (about 113px wide), so a 128–256px file is enough on any screen.
        sizes="120px"
        priority={priority}
        className={className}
      />
    </Link>
  );
}
