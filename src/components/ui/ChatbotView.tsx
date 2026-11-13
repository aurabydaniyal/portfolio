"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, AlertCircle, Briefcase, Brain, Check, ChevronDown, Code, Cpu, Mail, UserRound } from "lucide-react";
import ThoughtLine from "@/components/ThoughtLine";
import GlassSurface from "@/components/GlassSurface";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { PlaceholdersAndVanishInput } from "@/components/ui/placeholders-and-vanish-input";
import { INITIAL_FAQS } from "@/lib/chatbot-prompt";
import { useIsDark } from "@/lib/use-theme";

const AGENT_LOGO_SRC = "/agent-sphere-v3.png";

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

const GREETING = `Hey there! 👋 I'm DETA AI, developed by Daniyal.

I'm here to help you explore his projects, technical skills, experience, and work. You can also ask me about programming, Computer Science, AI, technology, or anything else you'd like to learn.

What would you like to know?`;

// Frontend display-only model options (visual selector only; never sent to backend)
const UI_MODELS = ["Delta 3.2", "Delta 4.0", "Delta 3.8"] as const;
type UiModel = (typeof UI_MODELS)[number];

const CHAT_PLACEHOLDERS = [
  "Message DETA AI — ask about Daniyal's projects...",
  "What AI, Computer Vision & RAG systems has he built?",
  "Ask a Python, Data Structures, or ML question...",
  "Tell me about Daniyal's skills & experience...",
  "How does Qdrant vector search work in RAG?",
];

const FAQ_ICONS = [UserRound, Briefcase, Code, Cpu, Brain, Mail];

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

/** Minimal, safe markdown-lite renderer: paragraphs, bullet/numbered lists, **bold**, `code`. */
function renderFormattedContent(text: string) {
  const inline = (line: string) =>
    line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
      if (part.startsWith("`") && part.startsWith("`") && part.length > 2)
        return (
          <code key={i} className="chat-inline-code mono">
            {part.slice(1, -1)}
          </code>
        );
      return part;
    });

  return text
    .trim()
    .split(/\n{2,}/)
    .map((block, b) => {
      const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
      if (!lines.length) return null;
      if (lines.every((l) => /^[-*•]\s+/.test(l)))
        return (
          <ul key={b} className="chat-msg__list">
            {lines.map((l, i) => <li key={i}>{inline(l.replace(/^[-*•]\s+/, ""))}</li>)}
          </ul>
        );
      if (lines.every((l) => /^\d+\.\s+/.test(l)))
        return (
          <ol key={b} className="chat-msg__list">
            {lines.map((l, i) => <li key={i}>{inline(l.replace(/^\d+\.\s+/, ""))}</li>)}
          </ol>
        );
      return (
        <p key={b} className="chat-msg__p">
          {lines.map((l, i) => (
            <span key={i}>
              {inline(l)}
              {i < lines.length - 1 && <br />}
            </span>
          ))}
        </p>
      );
    });
}

export default function ChatbotView({ onBack }: { onBack?: () => void }) {
  const router = useRouter();
  const isDark = useIsDark();
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [shardsFailed, setShardsFailed] = useState(false);
  const [liveSteps, setLiveSteps] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState<UiModel>("Delta 3.2");
  const [modelMenuOpen, setModelMenuOpen] = useState(false);

  const pageRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const modelMenuRef = useRef<HTMLDivElement>(null);
  const modelTriggerRef = useRef<HTMLButtonElement>(null);
  const busyRef = useRef(false);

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

  const showFaqs = messages.length === 0;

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
          <AnimatedThemeToggler className="theme-toggle" aria-label="Toggle light / dark theme" duration={550} />
        </div>
      </header>

      <main className="chat-main">
        <div className="chat-feed" role="log" aria-live="polite">
          <div className="chat-row chat-row--bot">
            <BotAvatar />
            <div className="chat-bot-col">
              <div className="chat-bubble chat-bubble--bot">
                {renderFormattedContent(GREETING)}
              </div>
            </div>
          </div>

          {showFaqs && (
            <div className="chat-faqs" aria-label="Suggested questions">
              {INITIAL_FAQS.map((faq, i) => {
                const Icon = FAQ_ICONS[i % FAQ_ICONS.length];
                return (
                  <button
                    key={faq.label}
                    type="button"
                    className="chat-faq"
                    style={{ animationDelay: `${120 + i * 70}ms` }}
                    onClick={() => send(faq.prompt)}
                    disabled={isLoading}
                  >
                    <GlassSurface
                      width="100%"
                      height="auto"
                      borderRadius={18}
                      refraction={false}
                      backgroundOpacity={0.2}
                      saturation={1.6}
                      className="chat-faq__glass"
                    >
                      <span className="chat-faq__icon" aria-hidden="true">
                        <Icon size={16} />
                      </span>
                      <span className="chat-faq__label">{faq.label}</span>
                    </GlassSurface>
                  </button>
                );
              })}
            </div>
          )}

          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="chat-row chat-row--user">
                <div className="chat-bubble chat-bubble--user">
                  <p className="chat-msg__p">{m.content}</p>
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
                      renderFormattedContent(m.content)
                    )}
                  </div>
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
                    const isSelected = selectedModel === model;
                    return (
                      <button
                        key={model}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`chat-model-option${isSelected ? " is-selected" : ""}`}
                        onClick={() => {
                          setSelectedModel(model);
                          setModelMenuOpen(false);
                          modelTriggerRef.current?.focus();
                        }}
                      >
                        <span className="chat-model-option__name">{model}</span>
                        <span className="chat-model-option__check" aria-hidden="true">
                          {isSelected && <Check size={14} strokeWidth={2.4} />}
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

