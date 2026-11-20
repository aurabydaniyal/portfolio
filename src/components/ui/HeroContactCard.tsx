"use client";

import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/data/site-config";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/Icons";

export default function HeroContactCard() {
  const [open, setOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div
      ref={cardRef}
      className={`hcc${open ? " is-open" : ""}`}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) return;
        setOpen((prev) => !prev);
      }}
      role="region"
      aria-label="Explore digital profiles"
    >
      <div className="hcc__boxshadow" aria-hidden="true" />
      <div className="hcc__main">
        <div className="hcc__top" aria-hidden="true" />
        <div className="hcc__side hcc__left" aria-hidden="true" />
        <div className="hcc__side hcc__right" aria-hidden="true" />
        <div className="hcc__title">EXPLORE</div>
        <div className="hcc__buttons">
          {siteConfig.githubUrl && (
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hcc__btn"
              aria-label="GitHub profile (opens in a new tab)"
              title="GitHub"
            >
              <GitHubIcon width={17} height={17} className="hcc__svg" />
            </a>
          )}
          {siteConfig.linkedinUrl && (
            <a
              href={siteConfig.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hcc__btn"
              aria-label="LinkedIn profile (opens in a new tab)"
              title="LinkedIn"
            >
              <LinkedInIcon width={17} height={17} className="hcc__svg" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

