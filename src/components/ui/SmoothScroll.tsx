"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Global smooth-scrolling controller powered by Lenis and synced to GSAP ScrollTrigger.
 * Automatically yields to fullscreen chat overlays, nested scroll containers, and reduced-motion settings.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.05,
      anchors: { offset: -84 },
      prevent: (node) =>
        Boolean(
          node instanceof Element &&
            node.closest(
              ".intro-gate, .chatbot-fullscreen-layer, .chatbot-launch-portal, .cert-modal-wrap, .cert-modal-backdrop, [data-lenis-prevent]",
            ),
        ),
    });

    // Keep Lenis paused while the fixed IntroGate scroller owns the viewport
    if (document.documentElement.dataset.intro === "active" || document.querySelector(".intro-gate")) {
      lenis.stop();
    }

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    let restoreRaf = 0;
    const onChatToggle = (event: Event) => {
      const detail = (event as CustomEvent<{ open?: boolean }>).detail;
      window.cancelAnimationFrame(restoreRaf);
      if (detail?.open) {
        lenis.stop();
      } else {
        // Wait one frame so FloatingChatbot restores window.scrollY before Lenis resumes
        restoreRaf = window.requestAnimationFrame(() => {
          if (document.documentElement.dataset.intro !== "active") {
            lenis.start();
            lenis.scrollTo(window.scrollY, { immediate: true, force: true });
          }
        });
      }
    };

    const onIntroChange = (event: Event) => {
      const detail = (event as CustomEvent<{ locked?: boolean }>).detail;
      window.cancelAnimationFrame(restoreRaf);
      if (detail?.locked) {
        lenis.stop();
      } else {
        restoreRaf = window.requestAnimationFrame(() => {
          lenis.start();
          lenis.scrollTo(window.scrollY, { immediate: true, force: true });
        });
      }
    };

    window.addEventListener("portfolio-chat-toggle", onChatToggle);
    window.addEventListener("portfolio-intro-change", onIntroChange);

    return () => {
      window.cancelAnimationFrame(restoreRaf);
      window.removeEventListener("portfolio-chat-toggle", onChatToggle);
      window.removeEventListener("portfolio-intro-change", onIntroChange);
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
    };
  }, []);

  return null;
}
