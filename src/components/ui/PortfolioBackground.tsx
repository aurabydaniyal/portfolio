"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useIsDark } from "@/lib/use-theme";

const Hyperspeed = dynamic(() => import("@/components/Hyperspeed"), {
  ssr: false,
});

export default function PortfolioBackground() {
  const isDark = useIsDark();
  const [active, setActive] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const updateSize = () => setIsMobile(window.innerWidth < 700);
    updateSize();
    window.addEventListener("resize", updateSize, { passive: true });

    const checkIntro = () => {
      if (document.documentElement.dataset.intro !== "active") {
        setActive(true);
      }
    };
    checkIntro();

    const onIntroChange = (e: Event) => {
      const detail = (e as CustomEvent<{ locked?: boolean }>).detail;
      if (detail && detail.locked === false) {
        setActive(true);
      }
    };
    const onChatToggle = (e: Event) => {
      const detail = (e as CustomEvent<{ open?: boolean }>).detail;
      setChatOpen(Boolean(detail?.open));
    };
    window.addEventListener("portfolio-intro-change", onIntroChange);
    window.addEventListener("portfolio-chat-toggle", onChatToggle);

    return () => {
      window.removeEventListener("resize", updateSize);
      window.removeEventListener("portfolio-intro-change", onIntroChange);
      window.removeEventListener("portfolio-chat-toggle", onChatToggle);
    };
  }, []);

  return (
    <div className="portfolio-bg" aria-hidden="true">
      {active && !chatOpen && (
        <div className="portfolio-bg__canvas">
          <Hyperspeed
            theme={isDark ? "dark" : "light"}
            curve="winding"
            curvature={0.85}
            speed={0.75}
            boost={2.2}
            fov={86}
            boostFov={118}
            lanes={3}
            roadWidth={10}
            medianWidth={2}
            density={isMobile ? 16 : 30}
            trailLength={1.2}
            lightSize={1.08}
            poles={isMobile ? 9 : 16}
            poleHeight={1.05}
            dust={isMobile ? 30 : 68}
            glow={isDark ? 0.72 : 0.34}
            reflections={isDark ? 0.62 : 0.28}
            steer={0.18}
            roadOpacity={isDark ? 0.22 : 0.16}
            maxPixelRatio={isMobile ? 1.15 : 1.5}
            boosting={false}
            tailColors={
              isDark
                ? ["#ffffff", "#e4e4e7", "#a1a1aa"]
                : ["#09090b", "#27272a", "#52525b"]
            }
            headColors={
              isDark
                ? ["#ffffff", "#f4f4f5", "#d4d4d8"]
                : ["#09090b", "#3f3f46", "#71717a"]
            }
            poleColors={isDark ? ["#f4f4f5"] : ["#18181b"]}
            roadColor={isDark ? "#09090b" : "#ececea"}
            lineColor={isDark ? "#2e2e34" : "#d4d4d8"}
            background={isDark ? "#050505" : "#f4f4f2"}
          />
        </div>
      )}
      <div className="portfolio-bg__scrim" />
    </div>
  );
}
