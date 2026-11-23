"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, AlertCircle, Check, ChevronDown, Copy, Lock } from "lucide-react";
import ThoughtLine from "@/components/ThoughtLine";
import GlassSurface from "@/components/GlassSurface";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { PlaceholdersAndVanishInput } from "@/components/ui/placeholders-and-vanish-input";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { useIsDark } from "@/lib/use-theme";

const AGENT_LOGO_SRC = "/agent-sphere-v4.png";

const AeroShards = dynamic(() => import("@/components/AeroShards"), { ssr: false });

interface ThoughtTrace {
  steps: string[];
  /** seconds spent thinking */
  elapsed: number;
}

interface ChatItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
  thought?: ThoughtTrace;
}

interface SourceInfo {
  section: string;
  category: string;
  score: number;
}

const GREETING = `Hey there! 👋 I'm DETA AI, developed by Muhammad Daniyal.

How can I help you today?`;

// Frontend display-only model options (visual selector only; never sent to backend)
const UI_MODELS = [
  { name: "Deta Delta 5.2", locked: false },
  { name: "Gemini 4 Neon", locked: true },
  { name: "Claude Opus 5.5", locked: true },
  { name: "GPT 6 Astra", locked: true },
] as const;
type UiModel = (typeof UI_MODELS)[number]["name"];

const CHAT_PLACEHOLDERS = [
  "Ask about Daniyal's Projects and Contact...",
  "Who is Muhammad Daniyal?",
  "What AI, Computer Vision & RAG systems has he built?",
  "What are Daniyal's technical skills & experience?",
  "How does Qdrant vector search work in RAG?",
  "Ask any Python, CS, or AI question...",
];

const STOP = new Set(
  "a an and are as at be by can could did do does for from has have he her him his how i if in is it its me my of on or our she so tell that the their them they this to us was we what when where which who why will with would you your about please daniyal daniyals".split(" "),
);

/** Pulls the meaningful words from a question to display as the search keywords. */
function extractKeywords(question: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of question.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, " ").split(/\s+/)) {
    const w = raw.replace(/^[.-]+|[.-]+$/g, "");
    if (w.length < 2 || STOP.has(w) || seen.has(w)) continue;
    seen.add(w);
    out.push(w);
    if (out.length === 5) break;
  }
  return out.length ? out : ["portfolio", "overview"];
}

function BotAvatar() {
  return (
    <span className="chat-avatar" aria-hidden="true">
      <GlassSurface width={36} height={36} borderRadius={999} refraction={false} backgroundOpacity={0.3} saturation={1.8} className="chat-avatar__glass">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={AGENT_LOGO_SRC} alt="" width={30} height={30} decoding="async" />
      </GlassSurface>
    </span>
  );
}

export default function ChatbotView({ onBack }: { onBack?: () => void }) {
  const router = useRouter();
  const isDark = useIsDark();
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [shardsFailed, setShardsFailed] = useState(false);
  const [liveSteps, setLiveSteps] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState<UiModel>("Deta Delta 5.2");
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const pageRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const modelMenuRef = useRef<HTMLDivElement>(null);
  const modelTriggerRef = useRef<HTMLButtonElement>(null);
  const copyTimerRef = useRef<number>(0);
  const busyRef = useRef(false);

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const copyMessage = useCallback(async (id: string, text: string) => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      // fall through to textarea copy fallback
    }
    if (!copied) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand("copy");
        ta.remove();
      } catch {
        copied = false;
      }
    }
    if (copied) {
      window.clearTimeout(copyTimerRef.current);
      setCopiedId(id);
      copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1800);
    }
  }, []);

  const clearChat = useCallback(() => {
    busyRef.current = false;
    setIsLoading(false);
    setLiveSteps([]);
    setMessages([]);
    setCopiedId(null);
  }, []);

  useEffect(() => {
    if (!modelMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (modelMenuRef.current && !modelMenuRef.current.contains(e.target as Node)) {
        setModelMenuOpen(false);
      }
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setModelMenuOpen(false);
        modelTriggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [modelMenuOpen]);

  useEffect(() => {
    try {
      sessionStorage.setItem("portfolio_launched", "1");
    } catch {
      // ignore storage errors
    }
    const onResize = () => setIsMobile(window.innerWidth < 700);
    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Sync with mobile visualViewport so opening the virtual keyboard resizes the chat layout
  // like a native AI app (ChatGPT / Gemini) and never shifts or reveals the page behind it.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    let prevHeight = vv.height;
    const syncViewport = () => {
      const el = pageRef.current;
      if (!el) return;
      const height = Math.round(vv.height);
      const offsetTop = Math.max(0, Math.round(vv.offsetTop));
      const keyboardOpen = window.innerHeight - height > 120;

      el.style.setProperty("--chat-vh", `${height}px`);
      el.style.setProperty("--chat-top", `${offsetTop}px`);
      if (keyboardOpen) {
        el.dataset.keyboard = "open";
      } else {
        delete el.dataset.keyboard;
      }

      if (height < prevHeight - 40) {
        window.requestAnimationFrame(() => {
          endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
        });
      }
      prevHeight = height;
    };

    syncViewport();
    vv.addEventListener("resize", syncViewport);
    vv.addEventListener("scroll", syncViewport);
    return () => {
      vv.removeEventListener("resize", syncViewport);
      vv.removeEventListener("scroll", syncViewport);
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  const handleBack = useCallback(() => {
    try {
      sessionStorage.setItem("portfolio_launched", "1");
    } catch {
      // ignore storage errors
    }
    if (onBack) {
      onBack();
      return;
    }
    router.push("/");
  }, [onBack, router]);

  const send = useCallback(
    async (raw: string, base?: ChatItem[]) => {
      const text = raw.trim();
      if (!text || busyRef.current) return;
      busyRef.current = true;

      const history = [
        ...(base ?? messages).filter((m) => !m.isError),
        { id: `u-${Date.now()}`, role: "user" as const, content: text },
      ];
      setMessages(history);
      setIsLoading(true);

      // Live "agent" trace: starts instantly, then streams its steps while the request is in flight
      const startedAt = performance.now();
      const keywords = extractKeywords(text);
      const steps: string[] = ["Reading your question"];
      setLiveSteps([...steps]);
      const push = (s: string) => {
        steps.push(s);
        setLiveSteps([...steps]);
      };
      const t1 = window.setTimeout(() => push(`Extracting keywords · ${keywords.join(", ")}`), 420);
      const t2 = window.setTimeout(() => push("Searching the knowledge base"), 950);

      const fail = (message: string) =>
        setMessages([...history, { id: `e-${Date.now()}`, role: "assistant", content: message, isError: true }]);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
        });
        const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string; sources?: SourceInfo[] };
        if (!res.ok || !data.reply) {
          fail(data.error || "Something went wrong while contacting the AI service. Please try again.");
        } else {
          window.clearTimeout(t1);
          window.clearTimeout(t2);
          const finalSteps = [...steps];
          if (finalSteps.length < 2) finalSteps.push(`Extracting keywords · ${keywords.join(", ")}`);
          if (finalSteps.length < 3) finalSteps.push("Searching the knowledge base");
          const src = data.sources ?? [];
          finalSteps.push(
            src.length
              ? `Found ${src.length} relevant section${src.length > 1 ? "s" : ""} · ${src
                  .map((s) => s.section.replace(/\s*\(Part \d+\/\d+\)/, ""))
                  .join(" | ")}`
              : "No close match in the knowledge base",
          );
          finalSteps.push("Writing the answer");
          const elapsed = Math.max(0.1, (performance.now() - startedAt) / 1000);
          setMessages([
            ...history,
            { id: `a-${Date.now()}`, role: "assistant", content: data.reply, thought: { steps: finalSteps, elapsed } },
          ]);
        }
      } catch {
        fail("Network error. Please check your connection and try again.");
      } finally {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
        busyRef.current = false;
        setIsLoading(false);
        setLiveSteps([]);
      }
    },
    [messages],
  );

  const retry = (errId: string) => {
    const idx = messages.findIndex((m) => m.id === errId);
    const lastUser = messages[idx - 1];
    if (!lastUser || lastUser.role !== "user") return;
    send(lastUser.content, messages.slice(0, idx - 1));
  };

  return (
    <div ref={pageRef} className="chat-page">
      <div className="chat-page__bg" aria-hidden="true">
        {!shardsFailed && (
          <AeroShards
            shardColor={isDark ? "#d4d4d8" : "#3f3f46"}
            accentColor={isDark ? "#ffffff" : "#09090b"}
            backgroundColor={isDark ? "#050505" : "#f4f4f2"}
            lightMode={!isDark}
            count={isMobile ? 360 : 720}
            speed={0.8}
            glow={isDark ? 0.4 : 0.2}
            grain={0.04}
            vignette={0.32}
            mouseInteraction={!isMobile}
            holdToGather={false}
            dpr={isMobile ? 1.05 : 1.4}
            className="chat-page__shards"
            onError={() => setShardsFailed(true)}
          />
        )}
        <div className="chat-page__scrim" />
      </div>

      <header className="chat-header">
        <div className="chat-header__inner">
          <button
            type="button"
            className="chat-icon-btn"
            aria-label="Back to portfolio"
            onClick={handleBack}
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <div className="chat-header__identity">
            <span className="chat-header__avatar" aria-hidden="true">
              <GlassSurface width={40} height={40} borderRadius={999} refraction={false} backgroundOpacity={0.3} saturation={1.8} className="chat-avatar__glass">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={AGENT_LOGO_SRC} alt="" width={34} height={34} decoding="async" />
              </GlassSurface>
            </span>
            <h1 className="chat-header__title">DETA AI</h1>
          </div>
          <div className="chat-header__actions">
            <button
              type="button"
              className="chat-delete-btn"
              onClick={clearChat}
              disabled={messages.length === 0 && !isLoading}
              aria-label="Clear chat messages"
              title="Clear chat"
            >
              <svg viewBox="0 0 448 512" className="chat-delete-btn__icon" aria-hidden="true">
                <path d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z" />
              </svg>
            </button>
            <AnimatedThemeToggler className="theme-toggle" aria-label="Toggle light / dark theme" duration={550} />
          </div>
        </div>
      </header>

      <main className="chat-main">
        <div className="chat-feed" role="log" aria-live="polite">
          <div className="chat-row chat-row--bot">
            <BotAvatar />
            <div className="chat-bot-col">
              <div className="chat-bubble chat-bubble--bot">
                <TextGenerateEffect words={GREETING} duration={0.45} staggerDelay={0.07} />
              </div>
              <div className="chat-msg-meta">
                <button
                  type="button"
                  className={`chat-copy-btn${copiedId === "greeting" ? " is-copied" : ""}`}
                  onClick={() => copyMessage("greeting", GREETING)}
                  aria-label="Copy greeting message"
                  title="Copy message"
                >
                  {copiedId === "greeting" ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                  <span>{copiedId === "greeting" ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>
          </div>

          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="chat-row chat-row--user">
                <div className="chat-user-col">
                  <div className="chat-bubble chat-bubble--user">
                    <p className="chat-msg__p">{m.content}</p>
                  </div>
                  <div className="chat-msg-meta chat-msg-meta--user">
                    <button
                      type="button"
                      className={`chat-copy-btn${copiedId === m.id ? " is-copied" : ""}`}
                      onClick={() => copyMessage(m.id, m.content)}
                      aria-label="Copy your message"
                      title="Copy message"
                    >
                      {copiedId === m.id ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                      <span>{copiedId === m.id ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div key={m.id} className="chat-row chat-row--bot">
                <BotAvatar />
                <div className="chat-bot-col">
                  <div className={`chat-bubble chat-bubble--bot${m.isError ? " chat-bubble--error" : ""}`}>
                    {m.isError ? (
                      <div className="chat-error">
                        <p className="chat-error__text">
                          <AlertCircle size={16} aria-hidden="true" />
                          <span>{m.content}</span>
                        </p>
                        <button type="button" className="chat-retry" onClick={() => retry(m.id)} disabled={isLoading}>
                          Try again
                        </button>
                      </div>
                    ) : (
                      <TextGenerateEffect words={m.content} duration={0.38} staggerDelay={0.045} maxTotalDelay={1.6} />
                    )}
                  </div>
                  <div className="chat-msg-meta">
                    <button
                      type="button"
                      className={`chat-copy-btn${copiedId === m.id ? " is-copied" : ""}`}
                      onClick={() => copyMessage(m.id, m.content)}
                      aria-label="Copy AI response"
                      title="Copy message"
                    >
                      {copiedId === m.id ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                      <span>{copiedId === m.id ? "Copied" : "Copy"}</span>
                    </button>
                    {m.thought && (
                      <ThoughtLine
                        className="chat-thought"
                        working={false}
                        steps={m.thought.steps}
                        elapsed={m.thought.elapsed}
                        doneLabel="Thought for"
                        showTimer
                        glyph="sparkle"
                        color="var(--text-2)"
                        glyphColor="var(--text)"
                        fontSize={13}
                      />
                    )}
                  </div>
                </div>
              </div>
            ),
          )}

          {isLoading && (
            <div className="chat-row chat-row--bot">
              <BotAvatar />
              <div className="chat-bot-col">
                <div className="chat-bubble chat-bubble--bot chat-bubble--thinking">
                  <ThoughtLine
                    className="chat-thought chat-thought--live"
                    label={liveSteps.length >= 3 ? "Searching knowledge…" : liveSteps.length === 2 ? "Extracting keywords…" : "Thinking…"}
                    working
                    shimmer
                    showTimer
                    steps={liveSteps}
                    fontSize={14}
                  />
                </div>
              </div>
            </div>
          )}
          <div ref={endRef} className="chat-feed__end" />
        </div>
      </main>

      <footer className="chat-dock">
        <PlaceholdersAndVanishInput
          placeholders={CHAT_PLACEHOLDERS}
          disabled={isLoading}
          ariaLabel="Message DETA AI"
          onSubmit={(_e, submittedValue) => {
            if (submittedValue) send(submittedValue);
          }}
          bottomToolbar={
            <div ref={modelMenuRef} className="chat-model-picker">
              {modelMenuOpen && (
                <div
                  className="chat-model-menu"
                  role="listbox"
                  aria-label="Select model"
                  onKeyDown={(e) => {
                    const options = Array.from(
                      e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]'),
                    );
                    const idx = options.indexOf(document.activeElement as HTMLButtonElement);
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      options[(idx + 1) % options.length]?.focus();
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      options[(idx - 1 + options.length) % options.length]?.focus();
                    }
                  }}
                >
                  {UI_MODELS.map((model) => {
                    const isSelected = selectedModel === model.name;
                    return (
                      <button
                        key={model.name}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        aria-disabled={model.locked || undefined}
                        disabled={model.locked}
                        className={`chat-model-option${isSelected ? " is-selected" : ""}${model.locked ? " is-locked" : ""}`}
                        onClick={() => {
                          if (model.locked) return;
                          setSelectedModel(model.name);
                          setModelMenuOpen(false);
                          modelTriggerRef.current?.focus();
                        }}
                      >
                        <span className="chat-model-option__name">{model.name}</span>
                        <span className="chat-model-option__check" aria-hidden="true">
                          {model.locked ? (
                            <Lock size={13} strokeWidth={2.1} />
                          ) : (
                            isSelected && <Check size={14} strokeWidth={2.4} />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                ref={modelTriggerRef}
                type="button"
                className={`chat-model-trigger${modelMenuOpen ? " is-open" : ""}`}
                onClick={() => setModelMenuOpen((open) => !open)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" && !modelMenuOpen) {
                    e.preventDefault();
                    setModelMenuOpen(true);
                  }
                }}
                aria-haspopup="listbox"
                aria-expanded={modelMenuOpen}
                aria-label={`Model selector: ${selectedModel}`}
              >
                <span className="chat-model-trigger__dot" aria-hidden="true" />
                <span className="chat-model-trigger__label">{selectedModel}</span>
                <ChevronDown size={14} className="chat-model-trigger__chevron" aria-hidden="true" />
              </button>
            </div>
          }
        />
      </footer>
    </div>
  );
}

