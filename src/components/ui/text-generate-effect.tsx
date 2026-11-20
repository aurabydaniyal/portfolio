"use client";

import { useEffect, useMemo } from "react";
import { motion, stagger, useAnimate } from "motion/react";
import { cn } from "@/lib/utils";

interface TextGenerateEffectProps {
  words: string;
  className?: string;
  filter?: boolean;
  duration?: number;
  staggerDelay?: number;
  maxTotalDelay?: number;
  formatted?: boolean;
}

/** Splits a plain text segment into animatable word spans while preserving trailing spaces. */
function renderWordSpans(segment: string, keyPrefix: string, filter: boolean) {
  const tokens = segment.split(/(\s+)/);
  return tokens.map((token, idx) => {
    if (!token) return null;
    if (/^\s+$/.test(token)) return token;
    return (
      <motion.span
        key={`${keyPrefix}-${idx}`}
        data-tge-word=""
        className="inline-block opacity-0"
        style={{
          filter: filter ? "blur(8px)" : "none",
        }}
      >
        {token}
      </motion.span>
    );
  });
}

/** Inline markdown-lite (**bold**, `code`) wrapped with per-word reveal spans. */
function renderAnimatedInline(line: string, keyPrefix: string, filter: boolean) {
  return line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${i}`}>
          {renderWordSpans(part.slice(2, -2), `${keyPrefix}-b-${i}`, filter)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <motion.code
          key={`${keyPrefix}-c-${i}`}
          data-tge-word=""
          className="chat-inline-code mono inline-block opacity-0"
          style={{ filter: filter ? "blur(8px)" : "none" }}
        >
          {part.slice(1, -1)}
        </motion.code>
      );
    }
    return <span key={`${keyPrefix}-t-${i}`}>{renderWordSpans(part, `${keyPrefix}-t-${i}`, filter)}</span>;
  });
}

export const TextGenerateEffect = ({
  words,
  className,
  filter = true,
  duration = 0.42,
  staggerDelay = 0.055,
  maxTotalDelay = 1.5,
  formatted = true,
}: TextGenerateEffectProps) => {
  const [scope, animate] = useAnimate();

  const wordCount = useMemo(
    () => Math.max(1, words.trim().split(/\s+/).filter(Boolean).length),
    [words],
  );

  const effectiveStagger = useMemo(
    () => Math.min(staggerDelay, maxTotalDelay / wordCount),
    [staggerDelay, maxTotalDelay, wordCount],
  );

  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      animate(
        "[data-tge-word]",
        { opacity: 1, filter: "none" },
        { duration: 0 },
      );
      return;
    }

    animate(
      "[data-tge-word]",
      {
        opacity: 1,
        filter: filter ? "blur(0px)" : "none",
      },
      {
        duration,
        delay: stagger(effectiveStagger),
        ease: "easeOut",
      },
    );
  }, [animate, duration, effectiveStagger, filter, words]);

  if (!formatted) {
    return (
      <div ref={scope} className={cn("chat-tge", className)}>
        <p className="chat-msg__p">{renderWordSpans(words, "plain", filter)}</p>
      </div>
    );
  }

  const blocks = words
    .trim()
    .split(/\n{2,}/)
    .map((block, b) => {
      const lines = block
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      if (!lines.length) return null;
      if (lines.every((l) => /^[-*•]\s+/.test(l))) {
        return (
          <ul key={b} className="chat-msg__list">
            {lines.map((l, i) => (
              <li key={i}>{renderAnimatedInline(l.replace(/^[-*•]\s+/, ""), `ul-${b}-${i}`, filter)}</li>
            ))}
          </ul>
        );
      }
      if (lines.every((l) => /^\d+\.\s+/.test(l))) {
        return (
          <ol key={b} className="chat-msg__list">
            {lines.map((l, i) => (
              <li key={i}>{renderAnimatedInline(l.replace(/^\d+\.\s+/, ""), `ol-${b}-${i}`, filter)}</li>
            ))}
          </ol>
        );
      }
      return (
        <p key={b} className="chat-msg__p">
          {lines.map((l, i) => (
            <span key={i}>
              {renderAnimatedInline(l, `p-${b}-${i}`, filter)}
              {i < lines.length - 1 && <br />}
            </span>
          ))}
        </p>
      );
    });

  return (
    <div ref={scope} className={cn("chat-tge", className)}>
      {blocks}
    </div>
  );
};
