"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import Folder from "@/components/Folder";
import HoldCopyEmail from "@/components/ui/HoldCopyEmail";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/Icons";
import { siteConfig } from "@/data/site-config";
import { useIsDark } from "@/lib/use-theme";

const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();

/**
 * Contact folder (React Bits Folder). Tap / click the folder to open it and its three pages slide out:
 *  1. Social — LinkedIn & GitHub   2. Email — hold to copy   3. Résumé — download
 */
export default function ContactFolder() {
  const isDark = useIsDark();
  const [view, setView] = useState<{ size: number; layout: "row" | "stack" } | null>(null);

  useEffect(() => {
    const update = () => {
      const vw = window.innerWidth;
      if (vw < 900) setView({ size: Math.max(1.15, Math.min(1.75, (vw - 40) / 224)), layout: "stack" });
      else setView({ size: 1.85, layout: "row" });
    };
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  if (!view) return <div className="contact-folder contact-folder--pending" aria-hidden="true" />;

  return (
    <div className="contact-folder" data-layout={view.layout}>
      <Folder
        label="Contact"
        mode="flap"
        variant="solid"
        color={isDark ? "#2a2a30" : "#d2d2d8"}
        paperColor="#f7f7f4"
        theme={isDark ? "dark" : "light"}
        tabPosition="left"
        layout={view.layout}
        size={view.size}
        draggable={false}
        zoomOnClick={view.layout === "stack"}
        frost={0.4}
        bounce={0.45}
      >
        <div className="cf-page" key="social">
          <span className="cf-eyebrow">01 · Social</span>
          <h4 className="cf-title">Find me online</h4>
          <p className="cf-text">Follow my projects, code and engineering journey.</p>
          <div className="cf-actions" onClick={stop}>
            {siteConfig.linkedinUrl && (
              <a className="cf-btn" href={siteConfig.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile (opens in a new tab)">
                <LinkedInIcon width={17} height={17} /> LinkedIn
              </a>
            )}
            {siteConfig.githubUrl && (
              <a className="cf-btn cf-btn--ink" href={siteConfig.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile (opens in a new tab)">
                <GitHubIcon width={17} height={17} /> GitHub
              </a>
            )}
          </div>
        </div>

        <div className="cf-page" key="email">
          <span className="cf-eyebrow">02 · Email</span>
          <h4 className="cf-title">Say hello</h4>
          <p className="cf-text">Press and hold the button to copy my email address.</p>
          <div className="cf-actions" onClick={stop}>
            {siteConfig.email && (
              <>
                <span className="cf-mail mono">{siteConfig.email}</span>
                <HoldCopyEmail email={siteConfig.email} size="sm" tone="paper" />
              </>
            )}
          </div>
        </div>

        <div className="cf-page" key="resume">
          <span className="cf-eyebrow">03 · Résumé</span>
          <h4 className="cf-title">My résumé</h4>
          <p className="cf-text">A one-page summary of my skills, projects and experience.</p>
          <div className="cf-actions" onClick={stop}>
            {siteConfig.resumeUrl && (
              <a className="cf-btn cf-btn--ink" href={siteConfig.resumeUrl} download="Muhammad-Daniyal-Resume.pdf">
                <Download size={17} aria-hidden="true" /> Download PDF
              </a>
            )}
          </div>
        </div>
      </Folder>
      <p className="contact-folder__hint">Tap the folder to open it</p>
    </div>
  );
}
