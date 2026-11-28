import Image from "next/image";
import Link from "next/link";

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
        priority={priority}
        className={className}
      />
    </Link>
  );
}
