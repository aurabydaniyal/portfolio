"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MarqueeProps {
  className?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
  children?: ReactNode;
  vertical?: boolean;
  repeat?: number;
  durationSec?: number;
  gapPx?: number;
}

/** Smooth infinite CSS marquee track supporting horizontal and vertical directions. */
export function Marquee({
  className,
  reverse = false,
  pauseOnHover = false,
  children,
  vertical = false,
  repeat = 4,
  durationSec = 24,
  gapPx = 14,
}: MarqueeProps) {
  return (
    <div
      style={
        {
          "--marquee-duration": `${durationSec}s`,
          "--marquee-gap": `${gapPx}px`,
        } as React.CSSProperties
      }
      className={cn(
        "ui-marquee",
        vertical ? "ui-marquee--vertical" : "ui-marquee--horizontal",
        pauseOnHover && "ui-marquee--pause",
        className,
      )}
    >
      {Array.from({ length: repeat }).map((_, i) => (
        <div
          key={i}
          aria-hidden={i > 0 || undefined}
          className={cn(
            "ui-marquee__track",
            vertical ? "ui-marquee__track--vertical" : "ui-marquee__track--horizontal",
            reverse && "is-reverse",
          )}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
