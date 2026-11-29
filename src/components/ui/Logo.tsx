import Image from "next/image";
import Link from "next/link";

/**
 * The logo links home. Landing at the top is handled site-wide: other pages open at the
 * top (data-scroll-behavior on <html>), and on the homepage itself SamePageLinks scrolls up.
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
  return (
    <Link href={href} aria-label={label} className="inline-flex shrink-0 items-center">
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
