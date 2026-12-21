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
    const hasHash = Boolean(window.location.hash);
    if (!hasHash) {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.documentElement.scrollTop = 0;
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 0.9,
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

    if (!hasHash) {
      lenis.scrollTo(0, { immediate: true, force: true });
    }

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
    let resizeTimer = 0;
    const refreshLayout = () => {
      if (document.documentElement.dataset.intro === "active") return;
      lenis.resize();
      ScrollTrigger.refresh();
    };

    if ("fonts" in document) {
      document.fonts.ready.then(refreshLayout).catch(() => undefined);
    }

    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(refreshLayout, 180);
    });
    ro.observe(document.body);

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
            ScrollTrigger.refresh();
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
          if (!window.location.hash) {
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });
            document.documentElement.scrollTop = 0;
            lenis.scrollTo(0, { immediate: true, force: true });
          } else {
            lenis.scrollTo(window.scrollY, { immediate: true, force: true });
          }
          refreshLayout();
        });
      }
    };

    const onScrollTo = (event: Event) => {
      const detail = (event as CustomEvent<{ target?: number | string; offset?: number; duration?: number }>).detail;
      if (detail?.target === undefined) return;
      lenis.scrollTo(detail.target, {
        offset: detail.offset ?? 0,
        duration: detail.duration ?? 1.15,
      });
    };

    window.addEventListener("portfolio-chat-toggle", onChatToggle);
    window.addEventListener("portfolio-intro-change", onIntroChange);
    window.addEventListener("portfolio-scroll-to", onScrollTo);

    return () => {
      window.cancelAnimationFrame(restoreRaf);
      window.clearTimeout(resizeTimer);
      ro.disconnect();
      window.removeEventListener("portfolio-chat-toggle", onChatToggle);
      window.removeEventListener("portfolio-intro-change", onIntroChange);
      window.removeEventListener("portfolio-scroll-to", onScrollTo);
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
    };
  }, []);

  return null;
}
