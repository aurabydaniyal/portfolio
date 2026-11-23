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

        <button
          type="button"
          className="pearl-btn"
          onClick={handleAskAi}
          aria-label="Ask DETA AI"
        >
          <span className="pearl-btn__wrap">
            <span className="pearl-btn__label">
              <span className="pearl-btn__spark pearl-btn__spark--idle" aria-hidden="true">✧</span>
              <span className="pearl-btn__spark pearl-btn__spark--hover" aria-hidden="true">✦</span>
              <span>Ask AI</span>
            </span>
          </span>
        </button>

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
