"use client";

import { useEffect, useState } from "react";
import Reveal from "@/components/ui/Reveal";
import Tilt from "@/components/ui/Tilt";
import { EncryptedText } from "@/components/ui/encrypted-text";
import { principles } from "@/data/engineering-principles";
import ScrollStack, { ScrollStackItem } from "@/components/ScrollStack";

export default function EngineeringSection() {
  const [isSingleCol, setIsSingleCol] = useState(false);

  useEffect(() => {
    const update = () => setIsSingleCol(window.innerWidth <= 680);
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  const rows = isSingleCol
    ? principles.map((p) => [p])
    : [principles.slice(0, 2), principles.slice(2, 4)].filter((r) => r.length > 0);

  return (
    <section id="engineering" className="section">
      <div className="container">
        <Reveal>
          <p className="eyebrow">04 — Under the Hood</p>
          <h2 className="h-section">
            <EncryptedText text="How I think about building systems" revealDelayMs={30} encryptedClassName="enc-scramble" revealedClassName="enc-revealed" />
          </h2>
          <p className="lead">Principles I design toward. Each card says whether it&apos;s a goal or already applied in project work.</p>
        </Reveal>

        <ScrollStack
          useWindowScroll={true}
          smoothScroll={false}
          itemDistance={isSingleCol ? 56 : 72}
          itemStackDistance={16}
          stackPosition="88px"
          itemScale={0.025}
          baseScale={0.94}
          dimAmount={0.06}
          holdDistance={24}
          className="project-scroll-stack"
        >
          {rows.map((row) => (
            <ScrollStackItem key={row.map((p) => p.num).join("-")} itemClassName="project-stack-item">
              <div className={row.length > 1 ? "grid-2" : "stack-single"}>
                {row.map((p) => (
                  <Tilt key={p.num} max={4}>
                    <article className="card ios-liquid-glass principle" style={{ height: "100%" }}>
                      <span className="num">{p.num}</span>
                      <div>
                        <h3>{p.title}</h3>
                        <p>{p.body}</p>
                        <div className="terminal">{p.flow}</div>
                        <span className="pkind">{p.kind}</span>
                      </div>
                    </article>
                  </Tilt>
                ))}
              </div>
            </ScrollStackItem>
          ))}
        </ScrollStack>
      </div>
    </section>
  );
}
