"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { useEffect } from "react";
import { captureAttribution } from "@/lib/tracking";

export function MotionProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    captureAttribution();
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user" transition={{ type: "spring", bounce: 0, visualDuration: 0.4 }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
