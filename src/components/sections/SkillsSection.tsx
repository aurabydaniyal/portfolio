"use client";

import { useEffect, useState } from "react";
import Reveal from "@/components/ui/Reveal";
import { EncryptedText } from "@/components/ui/encrypted-text";
import ScrollStack, { ScrollStackItem } from "@/components/ScrollStack";
import { foundations, skillCategories } from "@/data/skills";

function chunkItems<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

export default function SkillsSection() {
  const [isSingleCol, setIsSingleCol] = useState(false);

  useEffect(() => {
    const update = () => setIsSingleCol(window.innerWidth <= 680);
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  const skillRows = chunkItems(skillCategories, isSingleCol ? 1 : 2);

  return (
    <section id="stack" className="section">
      <div className="container">
        <Reveal>
          <p className="eyebrow">02 — Stack</p>
          <h2 className="h-section">
            <EncryptedText text="Skills & technology map" revealDelayMs={45} encryptedClassName="enc-scramble" revealedClassName="enc-revealed" />
          </h2>
          <p className="lead">Grouped by domain, with a clear line between what I focus on and what I&apos;m still exploring.</p>
          <div className="legend" aria-label="Legend">
            <span><i className="p" />Primary focus</span>
            <span><i />Also used</span>
            <span><i className="f" />Foundations / exploring</span>
          </div>
        </Reveal>

        <ScrollStack
          useWindowScroll={true}
          smoothScroll={false}
          itemDistance={isSingleCol ? 56 : 76}
          itemStackDistance={18}
          stackPosition="88px"
          itemScale={0.025}
          baseScale={0.94}
          dimAmount={0.07}
          holdDistance={28}
          className="project-scroll-stack skill-scroll-stack"
        >
          {skillRows.map((row) => (
            <ScrollStackItem key={row.map((c) => c.id).join("-")} itemClassName="project-stack-item">
              <div className={row.length > 1 ? "grid-2" : "stack-single"}>
                {row.map((c) => (
                  <article key={c.id} className="card skill-card" style={{ height: "100%" }}>
                    <h3>{c.title}</h3>
                    <p>{c.summary}</p>
                    <ul className="badges" style={{ listStyle: "none", padding: 0, margin: 0 }}>
                      {c.items.map((s) => (
                        <li
                          key={s.name}
                          className={`badge ${s.tier}${s.highlighted ? " badge--highlight" : ""}`}
                          title={s.note}
                        >
                          {s.highlighted && <span className="badge__dot" aria-hidden="true" />}
                          {s.name}
                          {s.level && <small className="level">{s.level}</small>}
                        </li>
                      ))}
                    </ul>
                    {c.alsoExplored && (
                      <p className="more"><b>Also explored</b>{c.alsoExplored.join(" · ")}</p>
                    )}
                  </article>
                ))}
              </div>
            </ScrollStackItem>
          ))}
        </ScrollStack>

        <Reveal>
          <div className="card foundations">
            <h3 style={{ margin: "0 0 6px", fontSize: 18 }}>Foundations / currently studying</h3>
            <p style={{ color: "var(--text-2)", fontSize: 15, margin: "0 0 14px" }}>
              Theoretical knowledge that underpins the applied work above — not advertised as hands-on expertise.
            </p>
            <ul className="badges" style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {foundations.map((f) => <li key={f} className="badge foundation">{f}</li>)}
            </ul>
          </div>
        </Reveal>

        <Reveal>
          <div className="fw-cube-stage" aria-label="Core frameworks 3D showcase: Next.js, Flask, React, LangChain, FastAPI, NodeJS">
            <p className="eyebrow fw-cube-label">Core Frameworks</p>
            <div className="fw-cube-wrap">
              <div className="fw-cube-glow" aria-hidden="true" />
              <div className="fw-cube-container">
                <div className="fw-cube">
                  <div className="fw-cube__face fw-cube__front"><span>Next.js</span></div>
                  <div className="fw-cube__face fw-cube__back"><span>Flask</span></div>
                  <div className="fw-cube__face fw-cube__right"><span>React</span></div>
                  <div className="fw-cube__face fw-cube__left"><span>LangChain</span></div>
                  <div className="fw-cube__face fw-cube__top"><span>FastAPI</span></div>
                  <div className="fw-cube__face fw-cube__bottom"><span>NodeJS</span></div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
