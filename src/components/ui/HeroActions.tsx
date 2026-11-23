"use client";

import { useRef } from "react";
import { Check, Download } from "lucide-react";
import HoldButton from "@/components/HoldButton";
import { siteConfig } from "@/data/site-config";

export default function HeroActions() {
  const downloadRef = useRef<HTMLAnchorElement>(null);
  const resumeHref = siteConfig.resumeUrl || "/Muhammad-Daniyal-Resume.pdf";

  const handleResumeDownload = () => {
    downloadRef.current?.click();
  };

  const handleAskAi = () => {
    window.dispatchEvent(new CustomEvent("portfolio-open-chat"));
  };

  return (
    <div className="hero-actions hero-enter" style={{ ["--i" as string]: 4 }}>
      <div className="cta-row hero-cta-row">
        <a href="#work" className="btn btn-primary">
          Explore Projects →
        </a>
        <a href="#contact" className="btn">
          Get in Touch
        </a>
      </div>

      <div className="cta-row hero-cta-row hero-cta-row--secondary">
        <button
          type="button"
          className="liquid-ask-btn"
          onClick={handleAskAi}
          aria-label="Ask DETA AI"
        >
          <span className="liquid-ask-btn__bg">
            <span>Ask AI</span>
          </span>
          <span className="liquid-ask-btn__drops" aria-hidden="true">
            <span className="liquid-ask-btn__drop liquid-ask-btn__drop--1" />
            <span className="liquid-ask-btn__drop liquid-ask-btn__drop--2" />
            <span className="liquid-ask-btn__drop liquid-ask-btn__drop--3" />
          </span>
        </button>

        <HoldButton
          size="md"
          radius={999}
          holdTime={1100}
          resetAfter={2200}
          fillDirection="right"
          backgroundColor="var(--fill-2)"
          fillColor="var(--accent)"
          textColor="var(--text)"
          fillTextColor="var(--on-accent)"
          icon={<Download size={15} aria-hidden="true" />}
          doneIcon={<Check size={15} aria-hidden="true" />}
          doneLabel="Downloading Resume…"
          onHold={handleResumeDownload}
          className="hero-hold-resume"
        >
          Hold To Download Resume
        </HoldButton>

        <svg width="0" height="0" className="liquid-filter-svg" aria-hidden="true">
          <defs>
            <filter id="ask-ai-liquid">
              <feGaussianBlur result="blur" stdDeviation={10} in="SourceGraphic" />
              <feColorMatrix
                result="liquid"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
                mode="matrix"
                in="blur"
              />
            </filter>
          </defs>
        </svg>

        <a
          ref={downloadRef}
          href={resumeHref}
          download="Muhammad-Daniyal-Resume.pdf"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        >
          Download Resume
        </a>
      </div>
    </div>
  );
}
