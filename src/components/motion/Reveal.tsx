"use client";

import * as m from "motion/react-m";
import type { HTMLMotionProps } from "motion/react";

type Props = HTMLMotionProps<"div"> & { delay?: number; y?: number };

/** Fades and lifts content in once as it scrolls into view. */
export function Reveal({ delay = 0, y = 20, children, ...rest }: Props) {
  return (
    <m.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay }}
      {...rest}
    >
      {children}
    </m.div>
  );
}
