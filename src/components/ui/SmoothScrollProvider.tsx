"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";

const LIQUID_GLASS_SELECTOR =
  ".liquid-glass-card, .card, .project-flip-card .flip-card__face, .chat-composer, .window";

export default function SmoothScrollProvider({ children }: { children: ReactNode }) {
  // 1. Lenis luxury smooth scrolling (desktop wheel smooth; native touch preserved on mobile)
  useEffect(() => {
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const lenis = new Lenis({
      lerp: 0.08,
      duration: 1.2,
      smoothWheel: true,
      syncTouch: false,
    });

    const syncLockState = () => {
      const d = document.documentElement.dataset;
      if (d.intro === "active" || d.chatOpen === "true") {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    syncLockState();

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    const onIntroChange = () => syncLockState();
    const onChatToggle = () => syncLockState();

    window.addEventListener("portfolio-intro-change", onIntroChange);
    window.addEventListener("portfolio-chat-toggle", onChatToggle);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("portfolio-intro-change", onIntroChange);
      window.removeEventListener("portfolio-chat-toggle", onChatToggle);
      lenis.destroy();
    };
  }, []);

  // 2. Lightweight delegated cursor tracking (--mouse-x, --mouse-y) for interactive Liquid Glass reflections
  useEffect(() => {
    const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
    if (isCoarse) return;

    let activeEl: HTMLElement | null = null;
    let rafId = 0;
    let clientX = 0;
    let clientY = 0;

    const updateVars = () => {
      rafId = 0;
      if (!activeEl) return;
      const rect = activeEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      activeEl.style.setProperty("--mouse-x", `${x.toFixed(1)}px`);
      activeEl.style.setProperty("--mouse-y", `${y.toFixed(1)}px`);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const target = (e.target as Element | null)?.closest<HTMLElement>(LIQUID_GLASS_SELECTOR) ?? null;
      activeEl = target;
      if (!target) return;
      clientX = e.clientX;
      clientY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateVars);
      }
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return <>{children}</>;
}

