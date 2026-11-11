"use client";

import { useEffect, useState } from "react";
import Reveal from "@/components/ui/Reveal";
import { projects } from "@/data/projects";
import type { Project } from "@/types/portfolio";
import Glass from "@/components/ui/Glass";
import Tilt from "@/components/ui/Tilt";
import { EncryptedText } from "@/components/ui/encrypted-text";
import ScrollStack, { ScrollStackItem } from "@/components/ScrollStack";

function chunkItems<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

function Card({ p }: { p: Project }) {
  return (
    <Tilt>
      <Glass className="project-glass">
        <article className="project glass-pad">
          <div className="proj-top">
            <span className={`status ${p.status.replace(" ", "")}`}>{p.status}</span>
            <span className="cat mono">{p.category}</span>
          </div>
          {p.badge && <span className="proj-badge mono">{p.badge}</span>}
          <h3>{p.title}</h3>
          <p className="lead" style={{ margin: 0, fontSize: 16 }}>{p.shortDescription}</p>
          <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
          <ul className="badges" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {p.technologies.map((t) => <li key={t} className="badge">{t}</li>)}
          </ul>
          <p className="statusnote"><strong>Status:</strong> {p.statusNote}</p>
          {p.caveat && <p className="caveat">{p.caveat}</p>}
          {p.futureWork && <p className="statusnote"><strong>Future:</strong> {p.futureWork.join("; ")}</p>}
          {(p.repoUrl || p.liveUrl) && (
            <div className="cta-row" style={{ margin: 0 }}>
              {p.repoUrl && <a className="btn" href={p.repoUrl} target="_blank" rel="noopener noreferrer">Repository</a>}
              {p.liveUrl && <a className="btn" href={p.liveUrl} target="_blank" rel="noopener noreferrer">Live demo</a>}
            </div>
          )}
        </article>
      </Glass>
    </Tilt>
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
            <EncryptedText text="Projects" revealDelayMs={70} encryptedClassName="enc-scramble" revealedClassName="enc-revealed" />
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
                  <Card key={p.slug} p={p} />
                ))}
              </div>
            </ScrollStackItem>
          ))}
        </ScrollStack>

        <Reveal>
          <h3 className="explore-title">Explorations</h3>
          <p className="lead" style={{ marginBottom: 24 }}>Early-stage ideas I&apos;m designing and researching.</p>
        </Reveal>
        <div className="grid-2">
          {explorations.map((p, i) => <Reveal key={p.slug} delay={i * 100}><Card p={p} /></Reveal>)}
        </div>
      </div>
    </section>
  );
}
