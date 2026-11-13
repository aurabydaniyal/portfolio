"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

interface VanishParticle {
  x: number;
  y: number;
  r: number;
  color: string;
}

const CANVAS_W = 780;
const CANVAS_H = 84;

export interface PlaceholdersAndVanishInputProps {
  placeholders: string[];
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  onSubmit?: (e: FormEvent<HTMLFormElement>, submittedValue?: string) => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  bottomToolbar?: ReactNode;
}

export function PlaceholdersAndVanishInput({
  placeholders,
  onChange,
  onSubmit,
  disabled = false,
  ariaLabel = "Message DETA AI",
  className,
  bottomToolbar,
}: PlaceholdersAndVanishInputProps) {
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const [value, setValue] = useState("");
  const [animating, setAnimating] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const rafRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<VanishParticle[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (placeholders.length <= 1) return;

    const startAnimation = () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        setCurrentPlaceholder((prev) => (prev + 1) % placeholders.length);
      }, 3200);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      } else {
        startAnimation();
      }
    };

    startAnimation();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [placeholders]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  /** Rasterizes the active text into pixel particles strictly on submit to avoid per-keystroke CPU overhead. */
  const extractPixels = useCallback((text: string): number => {
    const inputEl = inputRef.current;
    const canvas = canvasRef.current;
    if (!inputEl || !canvas) return 0;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return 0;

    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    const computedStyles = getComputedStyle(inputEl);
    const fontSize = parseFloat(computedStyles.getPropertyValue("font-size")) || 16;
    ctx.font = `${fontSize * 2}px ${computedStyles.fontFamily}`;
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FFF";
    ctx.fillText(text, 4, CANVAS_H / 2);

    const measuredWidth = Math.min(CANVAS_W, Math.ceil(ctx.measureText(text).width) + 24);
    const imageData = ctx.getImageData(0, 0, measuredWidth, CANVAS_H);
    const pixelData = imageData.data;
    const particles: VanishParticle[] = [];

    for (let y = 0; y < CANVAS_H; y++) {
      const rowOffset = 4 * y * measuredWidth;
      for (let x = 0; x < measuredWidth; x++) {
        const idx = rowOffset + 4 * x;
        const alpha = pixelData[idx + 3];
        if (alpha > 24 && (pixelData[idx] !== 0 || pixelData[idx + 1] !== 0 || pixelData[idx + 2] !== 0)) {
          particles.push({
            x,
            y,
            r: 1.05,
            color: `rgba(${pixelData[idx]}, ${pixelData[idx + 1]}, ${pixelData[idx + 2]}, ${(alpha / 255).toFixed(2)})`,
          });
        }
      }
    }

    particlesRef.current = particles;
    return measuredWidth;
  }, []);

  const runVanishAnimation = useCallback((startPos: number) => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }
    const stepSpeed = Math.max(10, Math.round(startPos / 26));

    const animateFrame = (pos: number) => {
      rafRef.current = window.requestAnimationFrame(() => {
        const nextParticles: VanishParticle[] = [];
        const list = particlesRef.current;

        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          if (p.x < pos) {
            nextParticles.push(p);
          } else {
            if (p.r <= 0.05) continue;
            p.x += Math.random() > 0.5 ? 1.15 : -1.15;
            p.y += Math.random() > 0.5 ? 1.15 : -1.15;
            p.r -= 0.065 * (0.4 + Math.random());
            if (p.r > 0.05) nextParticles.push(p);
          }
        }

        particlesRef.current = nextParticles;
        const ctx = canvasRef.current?.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
          for (let i = 0; i < nextParticles.length; i++) {
            const p = nextParticles[i];
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.r, p.r);
          }
        }

        if (nextParticles.length > 0) {
          animateFrame(pos - stepSpeed);
        } else {
          rafRef.current = null;
          setValue("");
          setAnimating(false);
        }
      });
    };

    animateFrame(startPos);
  }, []);

  const triggerSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const raw = inputRef.current?.value ?? value;
      const trimmed = raw.trim();
      if (!trimmed || disabled || animating) return;

      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      onSubmit?.(e, trimmed);

      if (reducedMotion) {
        setValue("");
        return;
      }

      setAnimating(true);
      const maxWidth = extractPixels(raw);
      if (maxWidth > 0 && particlesRef.current.length > 0) {
        runVanishAnimation(maxWidth);
      } else {
        setValue("");
        setAnimating(false);
      }
    },
    [animating, disabled, extractPixels, onSubmit, runVanishAnimation, value],
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      // Allow native form onSubmit to trigger cleanly when input is valid
      if (!value.trim() || disabled || animating) {
        e.preventDefault();
      }
    }
  };

  const canSend = Boolean(value.trim()) && !disabled && !animating;

  return (
    <form className={cn("chat-composer", className)} onSubmit={triggerSubmit}>
      <div className="chat-composer__main chat-vanish-stage">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={cn(
            "chat-vanish-canvas",
            animating ? "opacity-100" : "opacity-0",
          )}
        />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => {
            if (animating) return;
            setValue(e.target.value);
            onChange?.(e);
          }}
          onKeyDown={handleKeyDown}
          aria-label={ariaLabel}
          enterKeyHint="send"
          autoComplete="off"
          className={cn(
            "chat-composer__input chat-vanish-input",
            animating && "is-vanishing",
          )}
        />

        <div className="chat-vanish-placeholder" aria-hidden="true">
          <AnimatePresence mode="wait">
            {!value && !animating && placeholders.length > 0 && (
              <motion.p
                key={`placeholder-${currentPlaceholder}`}
                initial={{ y: 6, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="chat-vanish-placeholder__text"
              >
                {placeholders[currentPlaceholder]}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="chat-composer__toolbar">
        {bottomToolbar ?? <span />}

        <button
          type="submit"
          className="chat-composer__send"
          disabled={!canSend}
          aria-label="Send message"
        >
          <motion.svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="chat-composer__send-arrow"
          >
            <path stroke="none" d="M0 0h24v24H0z" fill="none" />
            <motion.path
              d="M5 12l14 0"
              initial={{ strokeDasharray: "50%", strokeDashoffset: "50%" }}
              animate={{ strokeDashoffset: canSend ? 0 : "50%" }}
              transition={{ duration: 0.28, ease: "linear" }}
            />
            <path d="M13 18l6 -6" />
            <path d="M13 6l6 6" />
          </motion.svg>
        </button>
      </div>
    </form>
  );
}
