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

/** Splits a plain text segment into animatable word spans while preserving spaces. */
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

function isSafeHref(href: string): boolean {
  return /^(https?:\/\/|mailto:|\/)/i.test(href.trim());
}

/** Inline markdown (**bold**, *italic*, `code`, [label](url)) with per-word reveal spans. */
function renderAnimatedInline(line: string, keyPrefix: string, filter: boolean) {
  return line
    .split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g)
    .map((part, i) => {
      if (!part) return null;

      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
      if (linkMatch && isSafeHref(linkMatch[2])) {
        const external = /^https?:\/\//i.test(linkMatch[2]);
        return (
          <a
            key={`${keyPrefix}-a-${i}`}
            href={linkMatch[2].trim()}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="chat-msg__link"
          >
            {renderWordSpans(linkMatch[1], `${keyPrefix}-a-${i}`, filter)}
          </a>
        );
      }

      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return (
          <strong key={`${keyPrefix}-b-${i}`} className="chat-msg__strong">
            {renderWordSpans(part.slice(2, -2), `${keyPrefix}-b-${i}`, filter)}
          </strong>
        );
      }

      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return (
          <em key={`${keyPrefix}-em-${i}`} className="chat-msg__em">
            {renderWordSpans(part.slice(1, -1), `${keyPrefix}-em-${i}`, filter)}
          </em>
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

type ParsedBlock =
  | { type: "heading"; level: 1 | 2 | 3 | 4; text: string }
  | { type: "paragraph"; lines: string[] }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "code"; lines: string[] }
  | { type: "hr" };

/** Parses markdown-lite into headings, paragraphs, lists, and code blocks even without blank lines. */
function parseMessageBlocks(raw: string): ParsedBlock[] {
  const lines = raw.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ParsedBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push({ type: "code", lines: codeLines });
      continue;
    }

    if (/^([-*_])\1{2,}$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = Math.min(4, headingMatch[1].length) as 1 | 2 | 3 | 4;
      blocks.push({ type: "heading", level, text: headingMatch[2].trim() });
      i++;
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        next.startsWith("```") ||
        /^([-*_])\1{2,}$/.test(next) ||
        /^#{1,4}\s+/.test(next) ||
        /^[-*•]\s+/.test(next) ||
        /^\d+[.)]\s+/.test(next)
      ) {
        break;
      }
      paraLines.push(next);
      i++;
    }
    if (paraLines.length) {
      blocks.push({ type: "paragraph", lines: paraLines });
    }
  }

  return blocks;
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

  const blocks = useMemo(() => parseMessageBlocks(words), [words]);

  useEffect(() => {
    const targets = scope.current?.querySelectorAll("[data-tge-word]");
    if (!targets || targets.length === 0) return;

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
  }, [animate, duration, effectiveStagger, filter, scope, words]);

  if (!formatted) {
    return (
      <div ref={scope} className={cn("chat-tge", className)}>
        <p className="chat-msg__p">{renderWordSpans(words, "plain", filter)}</p>
      </div>
    );
  }

  return (
    <div ref={scope} className={cn("chat-tge", className)}>
      {blocks.map((block, b) => {
        if (block.type === "heading") {
          const isMajor = block.level <= 2;
          return (
            <h3
              key={`h-${b}`}
              className={cn("chat-msg__h", isMajor && "chat-msg__h--major")}
            >
              {renderAnimatedInline(block.text, `h-${b}`, filter)}
            </h3>
          );
        }

        if (block.type === "ul") {
          return (
            <ul key={`ul-${b}`} className="chat-msg__list chat-msg__list--bullet">
              {block.items.map((item, idx) => (
                <li key={idx} className="chat-msg__li">
                  {renderAnimatedInline(item, `ul-${b}-${idx}`, filter)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol key={`ol-${b}`} className="chat-msg__list chat-msg__list--ordered">
              {block.items.map((item, idx) => (
                <li key={idx} className="chat-msg__li">
                  {renderAnimatedInline(item, `ol-${b}-${idx}`, filter)}
                </li>
              ))}
            </ol>
          );
        }

        if (block.type === "code") {
          return (
            <pre key={`code-${b}`} className="chat-msg__code mono">
              <code>{block.lines.join("\n")}</code>
            </pre>
          );
        }

        if (block.type === "hr") {
          return <hr key={`hr-${b}`} className="chat-msg__hr" />;
        }

        return (
          <p key={`p-${b}`} className="chat-msg__p">
            {block.lines.map((line, idx) => (
              <span key={idx}>
                {renderAnimatedInline(line, `p-${b}-${idx}`, filter)}
                {idx < block.lines.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
};
