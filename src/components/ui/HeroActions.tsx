"use client";

import { useRef } from "react";
import { Check, Download } from "lucide-react";
import HoldButton from "@/components/HoldButton";
import { siteConfig } from "@/data/site-config";

const IDLE_LETTERS = ["A", "s", "k", "\u00A0", "A", "I"];
const ACTIVE_LETTERS = ["O", "p", "e", "n", "i", "n", "g"];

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
        <div className="ask-ai-gen-wrap">
          <button
            type="button"
            className="ask-ai-gen"
            onClick={handleAskAi}
            aria-label="Ask DETA AI"
          >
            <svg
              className="ask-ai-gen__svg"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z"
              />
            </svg>
            <span className="ask-ai-gen__txt-wrapper">
              <span className="ask-ai-gen__txt ask-ai-gen__txt--1">
                {IDLE_LETTERS.map((ch, i) => (
                  <span key={i} className="ask-ai-gen__letter">
                    {ch}
                  </span>
                ))}
              </span>
              <span className="ask-ai-gen__txt ask-ai-gen__txt--2" aria-hidden="true">
                {ACTIVE_LETTERS.map((ch, i) => (
                  <span key={i} className="ask-ai-gen__letter">
                    {ch}
                  </span>
                ))}
              </span>
            </span>
          </button>
        </div>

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
