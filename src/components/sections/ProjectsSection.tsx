"use client";

import { useEffect, useState } from "react";
import Reveal from "@/components/ui/Reveal";
import { projects } from "@/data/projects";
import type { Project } from "@/types/portfolio";
import { EncryptedText } from "@/components/ui/encrypted-text";
import ScrollStack, { ScrollStackItem } from "@/components/ScrollStack";
import FlipCard from "@/components/FlipCard";
import SlideCommit from "@/components/SlideCommit";
import { GitHubIcon } from "@/components/ui/Icons";
import { useIsDark } from "@/lib/use-theme";

const GITHUB_REPOS_URL = "https://github.com/aurabydaniyal?tab=repositories";

function chunkItems<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

function Card({ p, isMobile, inStack = false }: { p: Project; isMobile: boolean; inStack?: boolean }) {
  const isDark = useIsDark();

  const handleSlideConfirm = () =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        window.open(GITHUB_REPOS_URL, "_blank", "noopener,noreferrer");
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
            <li key={f}>{f}</li>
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
          doneLabel="Opened GitHub"
          errorLabel="Try again"
          onConfirm={handleSlideConfirm}
          width={isMobile ? 250 : 284}
          height={54}
          radius={27}
          trackColor={isDark ? "#1a1a1f" : "#e4e4e9"}
          handleColor={isDark ? "#f5f5f7" : "#111114"}
          successColor={isDark ? "#f5f5f7" : "#111114"}
          holdMs={1200}
          className="project-slide-commit"
        />
        <a
          href={GITHUB_REPOS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn project-click-btn"
        >
          <GitHubIcon width={16} height={16} />
          Click To See →
        </a>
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
      height={isMobile ? 540 : 560}
      radius={24}
      background="transparent"
      color="var(--text)"
      tilt={!isMobile && !inStack}
      tiltMax={5}
      hoverScale={inStack ? 1 : 1.01}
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
  const [isSingleCol, setIsSingleCol] = useState(false);

  useEffect(() => {
    const update = () => setIsSingleCol(window.innerWidth <= 680);
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  const featured = projects.filter((p) => p.featured);
  const explorations = projects.filter((p) => !p.featured);
  const featuredRows = chunkItems(featured, isSingleCol ? 1 : 2);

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
          <p className="lead">Every project carries an honest status label. Concepts are labeled as concepts.</p>
        </Reveal>

        <ScrollStack
          useWindowScroll={true}
          smoothScroll={false}
          itemDistance={isSingleCol ? 64 : 84}
          itemStackDistance={18}
          stackPosition="88px"
          itemScale={0.025}
          baseScale={0.94}
          dimAmount={0.07}
          holdDistance={28}
          className="project-scroll-stack"
        >
          {featuredRows.map((row) => (
            <ScrollStackItem key={row.map((p) => p.slug).join("-")} itemClassName="project-stack-item">
              <div className={row.length > 1 ? "grid-2" : "stack-single"}>
                {row.map((p) => (
                  <Card key={p.slug} p={p} isMobile={isSingleCol} inStack />
                ))}
              </div>
            </ScrollStackItem>
          ))}
        </ScrollStack>

        <Reveal>
          <h3 className="explore-title">Explorations</h3>
          <p className="lead" style={{ marginBottom: 24 }}>
            Early-stage ideas I&apos;m designing and researching.
          </p>
        </Reveal>
        <div className="grid-2">
          {explorations.map((p, i) => (
            <Reveal key={p.slug} delay={i * 100}>
              <Card p={p} isMobile={isSingleCol} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
