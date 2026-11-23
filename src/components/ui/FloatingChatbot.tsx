"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import FlyingButton from "@/components/FlyingButton";
import GlassSurface from "@/components/GlassSurface";
import ChatbotView from "@/components/ui/ChatbotView";
import { useIsDark } from "@/lib/use-theme";

const AGENT_LOGO_SRC = "/agent-sphere-v4.png";

export default function FloatingChatbot() {
  const isDark = useIsDark();
  const [backToTopVisible, setBackToTopVisible] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [fogVisible, setFogVisible] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const portalRef = useRef<HTMLDivElement>(null);
  const savedScrollRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (chatOpen) return;
      setBackToTopVisible(window.scrollY > Math.max(480, window.innerHeight * 0.8));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chatOpen]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const closeChatbotOverlay = useCallback(
    (fromPopState = false) => {
      clearTimers();
      setChatOpen(false);
      setLaunching(false);
      setFogVisible(false);
      delete document.documentElement.dataset.chatOpen;
      document.documentElement.style.overflow = "";
      const siteRoot = document.getElementById("site-root");
      if (siteRoot) {
        siteRoot.style.top = "";
      }
      window.dispatchEvent(new CustomEvent("portfolio-chat-toggle", { detail: { open: false } }));

      if (!fromPopState && window.location.pathname === "/chat") {
        window.history.replaceState(null, "", "/");
      }

      const targetY = savedScrollRef.current;
      window.scrollTo({ top: targetY, behavior: "instant" });
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: "instant" });
      });
    },
    [clearTimers]
  );

  // Listen to browser Back button when the in-place chatbot view is open
  useEffect(() => {
    if (!chatOpen) return;
    const onPopState = () => {
      closeChatbotOverlay(true);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [chatOpen, closeChatbotOverlay]);

  const handleLaunchClick = useCallback(() => {
    if (launching || chatOpen) return;
    savedScrollRef.current = window.scrollY;
    try {
      sessionStorage.setItem("portfolio_launched", "1");
    } catch {
      // ignore storage errors
    }
    setLaunching(true);

    const fogTimer = window.setTimeout(() => {
      setFogVisible(true);
    }, 1250);

    const openTimer = window.setTimeout(() => {
      const siteRoot = document.getElementById("site-root");
      if (siteRoot) {
        siteRoot.style.top = `-${savedScrollRef.current}px`;
      }
      document.documentElement.dataset.chatOpen = "true";
      document.documentElement.style.overflow = "hidden";
      setChatOpen(true);
      setLaunching(false);
      setFogVisible(false);
      window.dispatchEvent(new CustomEvent("portfolio-chat-toggle", { detail: { open: true } }));
      try {
        window.history.pushState({ portfolioChat: true }, "", "/chat");
      } catch {
        // ignore history error
      }
    }, 2050);

    timersRef.current.push(fogTimer, openTimer);
  }, [chatOpen, launching]);

  // Allow hero "Ask AI" CTA to trigger the exact same rocket launch into DETA AI
  useEffect(() => {
    const onOpenChat = () => handleLaunchClick();
    window.addEventListener("portfolio-open-chat", onOpenChat);
    return () => window.removeEventListener("portfolio-open-chat", onOpenChat);
  }, [handleLaunchClick]);

  // Trigger the WebGL FlyingButton craft launch as soon as the portal mounts
  useEffect(() => {
    if (!launching) return;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        const craft = portalRef.current?.querySelector<HTMLButtonElement>(".flying-button__craft");
        craft?.click();
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [launching]);

  return (
    <>
      <div
        className={`floating-chatbot${backToTopVisible ? " shifted-up" : ""}${
          launching || chatOpen ? " is-launching" : ""
        }`}
      >
        <button
          type="button"
          className="floating-chatbot__btn"
          onClick={handleLaunchClick}
          aria-label="Open DETA AI"
          title="Open DETA AI"
        >
          <span className="floating-chatbot__glow" aria-hidden="true" />
          <GlassSurface
            width={60}
            height={60}
            borderRadius={999}
            refraction={false}
            backgroundOpacity={0.3}
            saturation={1.8}
            className="floating-chatbot__glass"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={AGENT_LOGO_SRC}
              alt=""
              width={50}
              height={50}
              className="floating-chatbot__logo"
              decoding="async"
            />
          </GlassSurface>
          <span className="floating-chatbot__pulse" aria-hidden="true" />
        </button>
      </div>

      {launching && (
        <div
          ref={portalRef}
          className="chatbot-launch-portal"
          role="dialog"
          aria-modal="true"
          aria-label="Launching DETA AI"
        >
          <div
            className={`chatbot-launch-portal__stage${backToTopVisible ? " shifted-up" : ""}`}
          >
            <FlyingButton
              theme={isDark ? "dark" : "light"}
              size="medium"
              radius={999}
              altitude={1200}
              hoverTime={5}
              jets={3}
              thrusters
              trigger="click"
              carryCursor={false}
              doubleClick={false}
              anchor="right"
              inset={18}
              smoke={2.0}
              turbulence={1.3}
              wobble={0.8}
              thrustColor={isDark ? "#ffffff" : "#18181b"}
              smokeColor={isDark ? "#f4f4f5" : "#52525b"}
              buttonColor={isDark ? "#0e0e11" : "#141417"}
              textColor="#fafafa"
              style={{ "--fly-h": "60px", "--fly-px": "0px" } as React.CSSProperties}
            >
              <span className="chatbot-launch-portal__craft-inner">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={AGENT_LOGO_SRC}
                  alt=""
                  width={50}
                  height={50}
                  className="chatbot-launch-portal__craft-logo"
                  decoding="async"
                />
              </span>
            </FlyingButton>
          </div>

          {fogVisible && (
            <div className="intro-fog chatbot-launch-portal__fog" aria-hidden="true">
              <div className="intro-fog__layer intro-fog__layer--1" />
              <div className="intro-fog__layer intro-fog__layer--2" />
              <div className="intro-fog__layer intro-fog__layer--3" />
            </div>
          )}
        </div>
      )}

      {chatOpen && (
        <div
          className="chatbot-fullscreen-layer"
          role="dialog"
          aria-modal="true"
          aria-label="DETA AI"
        >
          <ChatbotView
            onBack={() => {
              if (window.location.pathname === "/chat" && window.history.state?.portfolioChat) {
                window.history.back();
              } else {
                closeChatbotOverlay(false);
              }
            }}
          />
        </div>
      )}
    </>
  );
}
