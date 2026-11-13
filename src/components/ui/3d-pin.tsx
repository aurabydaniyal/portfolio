"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const PinContainer = ({
  children,
  title,
  href = "https://github.com/aurabydaniyal",
  className,
  containerClassName,
}: {
  children: React.ReactNode;
  title?: string;
  href?: string;
  className?: string;
  containerClassName?: string;
}) => {
  const [active, setActive] = useState(false);
  const [touchPinned, setTouchPinned] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const isOpen = active || touchPinned;

  useEffect(() => {
    if (!touchPinned) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setTouchPinned(false);
        setActive(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [touchPinned]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch") {
      setActive(true);
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch") {
      setActive(false);
    }
  };

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Allow direct click on the floating pin pill link to handle navigation itself
    if ((e.target as HTMLElement).closest("[data-pin-link]")) return;

    const isTouch =
      typeof window !== "undefined" &&
      window.matchMedia?.("(hover: none), (pointer: coarse)").matches;

    if (isTouch && !touchPinned) {
      e.preventDefault();
      setTouchPinned(true);
      return;
    }

    if (href) {
      window.open(href, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div
      ref={rootRef}
      className={cn("pin-3d", isOpen && "is-open", containerClassName)}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (href) window.open(href, "_blank", "noopener,noreferrer");
        }
      }}
      role="group"
      aria-label={title ? `${title} 3D interactive preview` : "3D interactive preview"}
    >
      <div className="pin-3d__stage">
        <div className={cn("pin-3d__card", className)}>{children}</div>
      </div>

      <PinPerspective title={title} href={href} isOpen={isOpen} />
    </div>
  );
};

export const PinPerspective = ({
  title,
  href,
  isOpen,
}: {
  title?: string;
  href?: string;
  isOpen: boolean;
}) => {
  return (
    <motion.div
      aria-hidden={!isOpen}
      className={cn("pin-3d__overlay", isOpen && "is-open")}
    >
      <div className="pin-3d__overlay-inner">
        <div className="pin-3d__pill-wrap">
          <a
            data-pin-link
            href={href || "https://github.com/aurabydaniyal"}
            target="_blank"
            rel="noopener noreferrer"
            className="pin-3d__pill mono"
          >
            <span className="pin-3d__pill-dot" aria-hidden="true" />
            <span className="pin-3d__pill-text">{title}</span>
            <ArrowUpRight size={13} className="pin-3d__pill-arrow" aria-hidden="true" />
            <span className="pin-3d__pill-line" aria-hidden="true" />
          </a>
        </div>

        <div className="pin-3d__rings" aria-hidden="true">
          {[0, 2, 4].map((delay) => (
            <motion.div
              key={delay}
              initial={{ opacity: 0, scale: 0, x: "-50%", y: "-50%" }}
              animate={{ opacity: [0, 0.85, 0.4, 0], scale: 1 }}
              transition={{ duration: 6, repeat: Infinity, delay }}
              className="pin-3d__ring"
            />
          ))}
        </div>

        <div className="pin-3d__beam-wrap" aria-hidden="true">
          <div className="pin-3d__beam pin-3d__beam--blur" />
          <div className="pin-3d__beam" />
          <div className="pin-3d__beacon pin-3d__beacon--blur" />
          <div className="pin-3d__beacon" />
        </div>
      </div>
    </motion.div>
  );
};
