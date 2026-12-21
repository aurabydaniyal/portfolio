"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import ScrollExpand from "@/components/ScrollExpand";
import LatticeLoader from "@/components/LatticeLoader";
import CountUp from "@/components/CountUp";
import { MultiStepLoader } from "@/components/ui/multi-step-loader";
import { EncryptedText } from "@/components/ui/encrypted-text";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { siteConfig } from "@/data/site-config";
import { useIsDark } from "@/lib/use-theme";

const Topography = dynamic(() => import("@/components/Topography"), {
  ssr: false,
});

const GhostFibers = dynamic(() => import("@/components/GhostFibers"), {
  ssr: false,
});

const LOADING_STATES = [
  { text: "Initializing Muhammad Daniyal's Portfolio..." },
  { text: "Establishing AI Engineering Environment..." },
  { text: "Loading Artificial Intelligence Projects..." },
  { text: "Initializing Computer Vision Systems..." },
  { text: "Preparing RAG & LLM Applications..." },
  { text: "Loading Technical Skills & Experience..." },
  { text: "Preparing Professional Experience..." },
  { text: "Establishing Professional Connection..." },
  { text: "Portfolio Successfully Initialized." },
  { text: "Welcome to My Digital World." },
];

type Phase = "intro" | "loading" | "revealing" | "done";

// On a manual browser reload on "/", clear portfolio_launched once at module load
// so a hard refresh plays the intro, while client-side navigations skip it cleanly.
if (typeof window !== "undefined") {
  try {
    const nav = performance.getEntriesByType?.("navigation")?.[0] as PerformanceNavigationTiming | undefined;
    if (nav?.type === "reload" && window.location.pathname === "/") {
      sessionStorage.removeItem("portfolio_launched");
    }
  } catch {
    // ignore
  }
}

export default function IntroGate() {
  const isDark = useIsDark();
  const [phase, setPhase] = useState<Phase>("intro");
  const [fogVisible, setFogVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [fibersHidden, setFibersHidden] = useState(false);
  const [loaderStep, setLoaderStep] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const frameRimRef = useRef<HTMLDivElement>(null);
  const fibersWrapRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<Phase>("intro");
  const timersRef = useRef<number[]>([]);
  const stepsDoneRef = useRef(false);
  const countDoneRef = useRef(false);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    const update = () => {
      setIsMobile(window.innerWidth < 700);
    };
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  const setSiteLocked = useCallback((locked: boolean) => {
    const site = document.getElementById("site-root");
    if (site) {
      if (locked) site.setAttribute("inert", "");
      else site.removeAttribute("inert");
    }
    document.documentElement.style.overflow = locked ? "hidden" : "";
    if (locked) {
      document.documentElement.dataset.intro = "active";
    } else {
      delete document.documentElement.dataset.intro;
    }
    window.dispatchEvent(new CustomEvent("portfolio-intro-change", { detail: { locked } }));
  }, []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("portfolio_launched") === "1") {
        if (rootRef.current) rootRef.current.style.display = "none";
        if (!window.location.hash) {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
          document.documentElement.scrollTop = 0;
        }
        setSiteLocked(false);
        const raf = window.requestAnimationFrame(() => setPhase("done"));
        return () => window.cancelAnimationFrame(raf);
      }
    } catch {
      // ignore storage errors
    }
    setSiteLocked(true);
    return () => {
      clearTimers();
      setSiteLocked(false);
    };
  }, [clearTimers, setSiteLocked]);

  const finishIntoPortfolio = useCallback(
    (immediate = false) => {
      if (phaseRef.current === "revealing" || phaseRef.current === "done") return;
      clearTimers();
      try {
        sessionStorage.setItem("portfolio_launched", "1");
      } catch {
        // ignore storage errors
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.documentElement.scrollTop = 0;
      setSiteLocked(false);
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        document.documentElement.scrollTop = 0;
      });

      if (immediate) {
        setPhase("done");
        return;
      }

      setPhase("revealing");
      schedule(() => {
        setPhase("done");
      }, 850);
    },
    [clearTimers, schedule, setSiteLocked]
  );

  // Triggered automatically once the visitor scrolls ~80% through the intro stage:
  // smoothly blurs the page and launches the multi-step portfolio checklist loader.
  const triggerScrollLaunch = useCallback(() => {
    if (phaseRef.current !== "intro") return;
    phaseRef.current = "loading";
    clearTimers();
    setFogVisible(true);
    setPhase("loading");
    setLoaderStep(0);
  }, [clearTimers]);

  // Synchronized fast progression: 9 check steps (210ms each = 1.89s) lock 1:1 with CountUp 0 -> 100
  useEffect(() => {
    if (phase !== "loading") return;
    let cancelled = false;
    stepsDoneRef.current = false;
    countDoneRef.current = false;
    const stepMs = 210;

    const fontsReady =
      typeof document !== "undefined" && "fonts" in document
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    const maybeFinish = () => {
      if (cancelled || !stepsDoneRef.current || !countDoneRef.current) return;
      fontsReady.then(() => {
        if (cancelled) return;
        const id = window.setTimeout(() => finishIntoPortfolio(false), 260);
        timersRef.current.push(id);
      });
    };

    let step = 0;
    const next = () => {
      if (cancelled) return;
      if (step < LOADING_STATES.length - 1) {
        step += 1;
        setLoaderStep(step);
        const id = window.setTimeout(next, stepMs);
        timersRef.current.push(id);
      } else {
        stepsDoneRef.current = true;
        maybeFinish();
      }
    };

    const first = window.setTimeout(next, stepMs);
    timersRef.current.push(first);

    // Fallback guard in case CountUp callback was skipped on reduced motion
    const guard = window.setTimeout(() => {
      countDoneRef.current = true;
      stepsDoneRef.current = true;
      maybeFinish();
    }, 2400);
    timersRef.current.push(guard);

    return () => {
      cancelled = true;
    };
  }, [phase, finishIntoPortfolio]);

  const handleCountEnd = useCallback(() => {
    countDoneRef.current = true;
    if (stepsDoneRef.current && phaseRef.current === "loading") {
      const id = window.setTimeout(() => finishIntoPortfolio(false), 260);
      timersRef.current.push(id);
    }
  }, [finishIntoPortfolio]);

  // Forward keyboard scroll keys (ArrowDown, PageDown, Space) into the ScrollExpand container
  useEffect(() => {
    if (phase !== "intro") return;
    const onKeyDown = (e: KeyboardEvent) => {
      const scroller = rootRef.current?.querySelector<HTMLElement>(".intro-gate__scroller");
      if (!scroller) return;
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        const delta = e.key === "ArrowDown" ? 160 : Math.round(window.innerHeight * 0.65);
        scroller.scrollBy({ top: delta, behavior: "smooth" });
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        const delta = e.key === "ArrowUp" ? -160 : -Math.round(window.innerHeight * 0.65);
        scroller.scrollBy({ top: delta, behavior: "smooth" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase]);

  const handleExpandProgress = useCallback(
    (p: number, eased: number, box: { width: number; height: number; radius: number }) => {
      if (frameRimRef.current) {
        const ix = Math.max(0, (100 - box.width) / 2);
        const iy = Math.max(0, (100 - box.height) / 2);
        frameRimRef.current.style.inset = `${iy.toFixed(2)}% ${ix.toFixed(2)}%`;
        frameRimRef.current.style.borderRadius = `${box.radius.toFixed(1)}px`;
        frameRimRef.current.style.opacity = (1 - eased * 0.85).toFixed(3);
      }
      if (fibersWrapRef.current) {
        const fadeOpacity = Math.max(0, 1 - eased * 1.45);
        fibersWrapRef.current.style.opacity = fadeOpacity.toFixed(3);
      }
      const shouldHideFibers = p >= 0.7;
      setFibersHidden((prev) => (prev === shouldHideFibers ? prev : shouldHideFibers));

      if (p >= 0.8 && phaseRef.current === "intro") {
        triggerScrollLaunch();
      }
    },
    [triggerScrollLaunch]
  );

  if (phase === "done") return null;

  const showStage = phase === "intro" || phase === "loading";
  const showFog = fogVisible || phase === "loading" || phase === "revealing";

  return (
    <div
      ref={rootRef}
      className="intro-gate"
      data-phase={phase}
      data-lenis-prevent=""
      role="dialog"
      aria-modal="true"
      aria-label={siteConfig.name}
    >
      {showStage && (
        <ScrollExpand
          className={`intro-gate__scroller${phase === "loading" ? " is-blurring" : ""}`}
          startWidth={isMobile ? 84 : 48}
          startHeight={isMobile ? 50 : 58}
          startRadius={28}
          endRadius={0}
          mediaZoom={1.16}
          scrollDistance={1.0}
          holdDistance={0.2}
          smoothing={0.09}
          overlayScrim={isDark ? 0.34 : 0.18}
          useWindowScroll={false}
          onProgress={handleExpandProgress}
          mediaNode={
            <div className="intro-gate__hyperspeed-wrap">
              <Topography
                color={isDark ? "#e4e4e7" : "#18181b"}
                lightMode={!isDark}
                lineCount={isMobile ? 16 : 24}
                lineWidth={1.15}
                majorLines
                elevation={1.1}
                foreground={0.22}
                scale={isMobile ? 0.95 : 1.08}
                detail={0.35}
                tilt={30}
                speed={0.28}
                direction="forward"
                morph={0.22}
                glow={isDark ? 0.65 : 0.35}
                depthOfField={0.38}
                fog={0.35}
                brightness={isDark ? 1.05 : 0.95}
                opacity={1}
                markers="plus"
                mouseInteraction={!isMobile}
                hoverEffect="lift"
                clickEffect="pulse"
                dpr={isMobile ? 1 : 1.35}
                className="intro-gate__topography"
              />
            </div>
          }
          stageUnder={
            <div className="intro-gate__backdrop" aria-hidden="true">
              <div className="intro-gate__grid" />
              <div
                ref={fibersWrapRef}
                className={`intro-gate__fibers-wrap${fibersHidden ? " is-hidden" : ""}`}
              >
                {!fibersHidden && (
                  <GhostFibers
                    glowColor={isDark ? "#e4e4e7" : "#27272a"}
                    lineColor={isDark ? "#ffffff" : "#09090b"}
                    secondaryColor={isDark ? "#71717a" : "#71717a"}
                    lightMode={!isDark}
                    threads={isMobile ? 54 : 84}
                    layers={isMobile ? 2 : 3}
                    rotation={isMobile ? 76 : 18}
                    scale={isMobile ? 1.55 : 1.22}
                    spread={isMobile ? 1.55 : 1.25}
                    volume={isMobile ? 1.2 : 0.95}
                    speed={0.45}
                    particles={isMobile ? 0.75 : 0.65}
                    sparkle={0.5}
                    glow={isDark ? 0.85 : 0.68}
                    brightness={isDark ? 1.05 : 0.92}
                    vignette={0.18}
                    grain={0.035}
                    mouseInteraction={!isMobile}
                    pulseOnClick={false}
                    paused={phase !== "intro" || fibersHidden}
                    dpr={isMobile ? 1 : 1.35}
                    className="intro-gate__fibers"
                  />
                )}
              </div>
              <div className="intro-gate__vignette" />
              <div className="intro-gate__scroll-loader mono">
                <LatticeLoader
                  label="Waiting to Scroll"
                  pattern="orbit"
                  grid={3}
                  shape="round"
                  cellSize={5}
                  gap={2.5}
                  fontSize={12.5}
                  glow
                  showTimer={false}
                />
              </div>
            </div>
          }
          stageOver={
            <div className="intro-gate__hud">
              {/* Sleek glass frame border tracking ScrollExpand */}
              <div ref={frameRimRef} className="intro-gate__frame-rim" aria-hidden="true" />

              {/* Top-Right Theme Toggle */}
              <div className="intro-gate__topbar">
                <div className="intro-gate__top-actions">
                  <AnimatedThemeToggler
                    className="theme-toggle intro-gate__theme-btn"
                    aria-label="Toggle light or dark theme"
                    duration={550}
                  />
                </div>
              </div>

              {/* Pure Typographic Central Identity (no card box) */}
              <div className="intro-gate__identity">
                <h1 className="intro-gate__name">{siteConfig.name}</h1>
                <p className="intro-gate__role mono">
                  <EncryptedText
                    text={siteConfig.role}
                    revealDelayMs={26}
                    flipDelayMs={42}
                    encryptedClassName="enc-scramble"
                    revealedClassName="enc-revealed"
                  />
                </p>
              </div>
            </div>
          }
        />
      )}

      {/* Full-Screen Fog Environment & Full-Page Aceternity Multi-Step Loader */}
      {showFog && (
        <div className="intro-fog" data-fog-phase={phase}>
          <div className="intro-fog__layer intro-fog__layer--1" aria-hidden="true" />
          <div className="intro-fog__layer intro-fog__layer--2" aria-hidden="true" />
          <div className="intro-fog__layer intro-fog__layer--3" aria-hidden="true" />

          {phase === "loading" && (
            <>
              <div className="intro-loader-count" aria-hidden="true">
                <div className="intro-loader-count__num">
                  <CountUp
                    from={0}
                    to={100}
                    duration={1.89}
                    trigger="load"
                    easing="linear"
                    mode="count"
                    onEnd={handleCountEnd}
                  />
                </div>
              </div>
              <MultiStepLoader
                loadingStates={LOADING_STATES}
                loading
                value={loaderStep}
                loop={false}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
