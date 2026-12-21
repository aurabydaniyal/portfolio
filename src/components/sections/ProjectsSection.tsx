"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import { projects } from "@/data/projects";
import type { Project } from "@/types/portfolio";
import { EncryptedText } from "@/components/ui/encrypted-text";
import FlipCard from "@/components/FlipCard";
import SlideCommit from "@/components/SlideCommit";
import { GitHubIcon } from "@/components/ui/Icons";
import type { MorphSliderItem } from "@/components/MorphSlider";
import { useIsDark } from "@/lib/use-theme";

const MorphSlider = dynamic(() => import("@/components/MorphSlider"), {
  ssr: false,
});

const GITHUB_REPOS_URL = "https://github.com/aurabydaniyal?tab=repositories";

const ORDERED_PROJECTS: Project[] = [
  ...projects.filter((p) => p.featured),
  ...projects.filter((p) => !p.featured),
];

function shortProjectName(title: string): string {
  return title.split(/\s+—\s+/)[0].trim();
}

function renderFeatureText(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={idx}>{part.slice(2, -2)}</strong>
    ) : (
      part
    ),
  );
}

/** Generates lightweight monochrome WebGL SVG textures so MorphSlider morphs without external network fetches. */
function buildProjectBackdropUri(index: number, isDark: boolean): string {
  const bgA = isDark ? "#08080a" : "#e9e9e6";
  const bgB = isDark ? "#1a1a20" : "#f7f7f4";
  const stroke = isDark ? "rgba(255,255,255,0.22)" : "rgba(10,10,12,0.16)";
  const glow = isDark ? "rgba(255,255,255,0.18)" : "rgba(10,10,12,0.12)";
  const cx = 240 + ((index * 173) % 480);
  const cy = 140 + ((index * 137) % 240);
  const r1 = 120 + (index % 3) * 38;
  const r2 = 210 + (index % 4) * 32;
  const yGrid = 64 + (index % 3) * 16;

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 960 560' width='960' height='560'>
    <defs>
      <linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0%' stop-color='${bgA}'/>
        <stop offset='100%' stop-color='${bgB}'/>
      </linearGradient>
      <radialGradient id='orb' cx='50%' cy='50%' r='50%'>
        <stop offset='0%' stop-color='${glow}'/>
        <stop offset='100%' stop-color='transparent'/>
      </radialGradient>
    </defs>
    <rect width='960' height='560' fill='url(#bg)'/>
    <circle cx='${cx}' cy='${cy}' r='${r2}' fill='url(#orb)'/>
    <circle cx='${cx}' cy='${cy}' r='${r1}' fill='none' stroke='${stroke}' stroke-width='1.5'/>
    <circle cx='${960 - cx}' cy='${560 - cy}' r='${r1 * 0.72}' fill='none' stroke='${stroke}' stroke-width='1'/>
    <path d='M0 ${yGrid} H960 M0 ${yGrid * 3} H960 M0 ${yGrid * 5} H960' stroke='${stroke}' stroke-width='0.75' opacity='0.5'/>
    <path d='M${cx} 0 V560 M${960 - cx} 0 V560' stroke='${stroke}' stroke-width='0.75' opacity='0.4'/>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function Card({ p, isMobile }: { p: Project; isMobile: boolean }) {
  const isDark = useIsDark();

  const targetUrl = p.repoUrl || p.liveUrl || GITHUB_REPOS_URL;

  const handleSlideConfirm = () =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        window.open(targetUrl, "_blank", "noopener,noreferrer");
        resolve();
      }, 450);
    });

  const frontFace = (
    <article className="project project-face project-face--front">
      <div className="proj-top">
        <span className={`status ${p.status.replace(" ", "")}`}>{p.status}</span>
        <span className="cat mono">{p.category}</span>
      </div>
      {p.badge && <span className="proj-badge mono">{p.badge}</span>}
      <h3>{p.title}</h3>
      <p className="project-desc">{p.shortDescription}</p>
      <div className="project-body-scroll">
        <ul>
          {p.features.map((f) => (
            <li key={f}>{renderFeatureText(f)}</li>
          ))}
        </ul>
        <ul className="badges" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {p.technologies.map((t) => (
            <li key={t} className="badge">
              {t}
            </li>
          ))}
        </ul>
        <p className="statusnote">
          <strong>Status:</strong> {p.statusNote}
        </p>
        {p.caveat && <p className="caveat">{p.caveat}</p>}
        {p.futureWork && (
          <p className="statusnote">
            <strong>Future:</strong> {p.futureWork.join("; ")}
          </p>
        )}
      </div>
      <div className="project-flip-hint mono" aria-hidden="true">
        <span className="project-flip-hint__dot" />
        Touch to flip
      </div>
    </article>
  );

  const backFace = (
    <article className="project project-face project-face--back">
      <div className="proj-top">
        <span className={`status ${p.status.replace(" ", "")}`}>{p.status}</span>
        <span className="cat mono">{p.category}</span>
      </div>
      <div className="project-back-main">
        <div className="project-back-icon" aria-hidden="true">
          <GitHubIcon width={24} height={24} />
        </div>
        <h3>{p.title}</h3>
        <p className="project-back-desc">{p.shortDescription}</p>
      </div>
      <div
        className="project-back-actions"
        data-no-flip
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <SlideCommit
          label="Slide to Go"
          doneLabel={p.liveUrl && !p.repoUrl ? "Opened Live" : "Opened GitHub"}
          errorLabel="Try again"
          onConfirm={handleSlideConfirm}
          width={isMobile ? 248 : 284}
          height={54}
          radius={27}
          trackColor={isDark ? "#1a1a1f" : "#e4e4e9"}
          handleColor={isDark ? "#f5f5f7" : "#111114"}
          successColor={isDark ? "#f5f5f7" : "#111114"}
          holdMs={1200}
          className="project-slide-commit"
        />
      </div>
      <div className="project-flip-hint mono" aria-hidden="true">
        <span className="project-flip-hint__dot" />
        Touch to flip back
      </div>
    </article>
  );

  return (
    <FlipCard
      front={frontFace}
      back={backFace}
      width="100%"
      height={isMobile ? 510 : 540}
      radius={24}
      background="transparent"
      color="var(--text)"
      tilt={false}
      hoverScale={1}
      stiffness={210}
      damping={24}
      glare={true}
      glareOpacity={isDark ? 0.14 : 0.1}
      shadow={false}
      ariaLabel={`${p.title} — touch or click to flip card`}
      className="project-flip-card"
    />
  );
}

export default function ProjectsSection() {
  const isDark = useIsDark();
  const [isMobile, setIsMobile] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const swipeStartRef = useRef<{ x: number; y: number; ignore: boolean } | null>(null);
  const activeTabRef = useRef<HTMLButtonElement | null>(null);
  const didMountTabsRef = useRef(false);

  useEffect(() => {
    const update = () => setIsMobile(window.innerWidth <= 680);
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  // Keep active project pill centered horizontally without ever scrolling the page vertically
  useEffect(() => {
    if (!didMountTabsRef.current) {
      didMountTabsRef.current = true;
      return;
    }
    const tab = activeTabRef.current;
    const list = tab?.parentElement;
    if (!tab || !list) return;
    const targetLeft = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [activeIndex]);

  const morphItems = useMemo<MorphSliderItem[]>(
    () =>
      ORDERED_PROJECTS.map((p, i) => ({
        image: buildProjectBackdropUri(i, isDark),
        caption: p.title,
      })),
    [isDark],
  );

  const goTo = useCallback((nextIdx: number) => {
    const total = ORDERED_PROJECTS.length;
    const normalized = ((nextIdx % total) + total) % total;
    setActiveIndex((prev) => {
      if (normalized === prev) return prev;
      setDirection(normalized > prev ? 1 : -1);
      return normalized;
    });
  }, []);

  const step = useCallback(
    (delta: number) => {
      const total = ORDERED_PROJECTS.length;
      setDirection(delta >= 0 ? 1 : -1);
      setActiveIndex((prev) => (prev + delta + total) % total);
    },
    [],
  );

  const activeProject = ORDERED_PROJECTS[activeIndex];

  return (
    <section id="work" className="section">
      <div className="container">
        <Reveal>
          <p className="eyebrow">03 — Selected Work</p>
          <h2 className="h-section">
            <EncryptedText
              text="Projects"
              revealDelayMs={70}
              encryptedClassName="enc-scramble"
              revealedClassName="enc-revealed"
            />
          </h2>
          <p className="lead">
            Every project carries an honest status label. Concepts are labeled as concepts.
          </p>
        </Reveal>

        <div
          className="project-morph-shell"
          role="region"
          aria-roledescription="carousel"
          aria-label="Projects showcase slider"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              step(1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              step(-1);
            }
          }}
        >
          {/* Compact mobile-first quick selector pills */}
          <div className="project-morph-tabs" role="tablist" aria-label="Select project">
            {ORDERED_PROJECTS.map((p, i) => {
              const isSelected = i === activeIndex;
              return (
                <button
                  key={p.slug}
                  ref={isSelected ? activeTabRef : undefined}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`project-morph-tab${isSelected ? " is-active" : ""}`}
                  onClick={() => goTo(i)}
                >
                  <span className="project-morph-tab__num mono">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="project-morph-tab__name">{shortProjectName(p.title)}</span>
                </button>
              );
            })}
          </div>

          {/* MorphSlider WebGL shader stage + active FlipCard */}
          <div
            className="project-morph-stage"
            onPointerDown={(e) => {
              const target = e.target as HTMLElement | null;
              const ignore = Boolean(target?.closest("[data-no-flip]"));
              swipeStartRef.current = { x: e.clientX, y: e.clientY, ignore };
            }}
            onPointerUp={(e) => {
              const start = swipeStartRef.current;
              swipeStartRef.current = null;
              if (!start || start.ignore) return;
              const dx = e.clientX - start.x;
              const dy = e.clientY - start.y;
              if (Math.abs(dx) >= 52 && Math.abs(dx) > Math.abs(dy) * 1.35) {
                step(dx < 0 ? 1 : -1);
              }
            }}
            onPointerCancel={() => {
              swipeStartRef.current = null;
            }}
          >
            <div className="project-morph-backdrop" aria-hidden="true">
              <MorphSlider
                items={morphItems}
                activeIndex={activeIndex}
                onIndexChange={(idx) => setActiveIndex(idx)}
                transition="melt"
                duration={0.85}
                intensity={0.5}
                scale={2.3}
                aberration={0.28}
                drift={0.35}
                overlayColor={isDark ? "#050505" : "#f4f4f2"}
                showCaptions={false}
                showControls={false}
                showIndicators={false}
                dprCap={isMobile ? 1 : 1.4}
                className="project-morph-webgl"
              />
            </div>

            <button
              type="button"
              className="project-morph-arrow project-morph-arrow--prev"
              onClick={() => step(-1)}
              aria-label="Previous project"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>

            <div className="project-morph-viewport">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeProject.slug}
                  initial={{
                    opacity: 0,
                    x: direction * 28,
                    scale: 0.96,
                    filter: "blur(6px)",
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    scale: 1,
                    filter: "blur(0px)",
                  }}
                  exit={{
                    opacity: 0,
                    x: direction * -28,
                    scale: 0.96,
                    filter: "blur(6px)",
                  }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="project-morph-card-wrap"
                >
                  <Card p={activeProject} isMobile={isMobile} />
                </motion.div>
              </AnimatePresence>
            </div>

            <button
              type="button"
              className="project-morph-arrow project-morph-arrow--next"
              onClick={() => step(1)}
              aria-label="Next project"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>

          {/* Mobile-first bottom navigation bar: Prev + Dots + Counter + Next */}
          <div className="project-morph-footer">
            <button
              type="button"
              className="project-morph-mobile-btn"
              onClick={() => step(-1)}
              aria-label="Previous project"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>

            <div className="project-morph-dots" role="tablist" aria-label="Project slides">
              {ORDERED_PROJECTS.map((p, i) => (
                <button
                  key={p.slug}
                  type="button"
                  role="tab"
                  aria-selected={i === activeIndex}
                  aria-label={`View ${p.title}`}
                  className={`project-morph-dot${i === activeIndex ? " is-active" : ""}`}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>

            <span className="project-morph-counter mono" aria-live="polite">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(ORDERED_PROJECTS.length).padStart(2, "0")}
            </span>

            <button
              type="button"
              className="project-morph-mobile-btn"
              onClick={() => step(1)}
              aria-label="Next project"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
