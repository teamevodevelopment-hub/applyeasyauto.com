"use client";

import { useEffect } from "react";
import { useSpring, useTransform } from "motion/react";
import * as m from "motion/react-m";

/** A figure that glides to its new value instead of jumping. */
export function AnimatedNumber({ value, format, className }: { value: number; format: (v: number) => string; className?: string }) {
  const spring = useSpring(value, { stiffness: 220, damping: 32, mass: 0.6 });
  const text = useTransform(() => format(spring.get()));

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return (
    <m.span className={className} aria-hidden>
      {text}
    </m.span>
  );
}
