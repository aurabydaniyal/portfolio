"use client";

import type { ReactNode } from "react";
import FadeContent from "@/components/FadeContent";

/**
 * Scroll-entrance wrapper used across portfolio sections. Powered by GSAP ScrollTrigger
 * (`FadeContent` with GPU-accelerated rise + opacity transitions) for smooth 60fps reveals.
 */
export default function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <FadeContent effect="rise" blur={false} duration={0.85} ease="power3.out" delay={delay} threshold={0.08}>
      {children}
    </FadeContent>
  );
}
