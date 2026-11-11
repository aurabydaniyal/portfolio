"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowUp, AlertCircle } from "lucide-react";
import ThoughtLine from "@/components/ThoughtLine";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { INITIAL_FAQS } from "@/lib/chatbot-prompt";
import { useIsDark } from "@/lib/use-theme";

const AeroShards = dynamic(() => import("@/components/AeroShards"), { ssr: false });

interface ChatItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
}

const GREETING = "Hi! I'm Daniyal's Bot. Ask me anything about his work, skills or projects.";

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
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [shardsFailed, setShardsFailed] = useState(false);

  const pageRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const busyRef = useRef(false);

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

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [input]);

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
      setInput("");

      const history = [
        ...(base ?? messages).filter((m) => !m.isError),
        { id: `u-${Date.now()}`, role: "user" as const, content: text },
      ];
      setMessages(history);
      setIsLoading(true);

      const fail = (message: string) =>
        setMessages([...history, { id: `e-${Date.now()}`, role: "assistant", content: message, isError: true }]);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
        });
        const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
        if (!res.ok || !data.reply) {
          fail(data.error || "Something went wrong while contacting the AI service. Please try again.");
        } else {
          setMessages([...history, { id: `a-${Date.now()}`, role: "assistant", content: data.reply }]);
        }
      } catch {
        fail("Network error. Please check your connection and try again.");
      } finally {
        busyRef.current = false;
        setIsLoading(false);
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

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(input);
    }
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
            count={isMobile ? 450 : 1000}
            speed={0.8}
            glow={isDark ? 0.4 : 0.2}
            grain={0.04}
            vignette={0.32}
            mouseInteraction={!isMobile}
            holdToGather={false}
            dpr={isMobile ? 1.25 : 2}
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
            <span className="brand-dot" aria-hidden="true" />
            <h1 className="chat-header__title">Daniyal&apos;s Bot</h1>
          </div>
          <AnimatedThemeToggler className="theme-toggle" aria-label="Toggle light / dark theme" duration={550} />
        </div>
      </header>

      <main className="chat-main">
        <div className="chat-feed" role="log" aria-live="polite">
          <div className="chat-row chat-row--bot">
            <div className="chat-bubble chat-bubble--bot">
              <p className="chat-msg__p">{GREETING}</p>
            </div>
          </div>

          {showFaqs && (
            <div className="chat-faqs" aria-label="Suggested questions">
              {INITIAL_FAQS.map((faq, i) => (
                <button
                  key={faq.label}
                  type="button"
                  className="chat-faq"
                  style={{ animationDelay: `${100 + i * 50}ms` }}
                  onClick={() => send(faq.prompt)}
                  disabled={isLoading}
                >
                  {faq.label}
                </button>
              ))}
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
              </div>
            ),
          )}

          {isLoading && (
            <div className="chat-row chat-row--bot">
              <div className="chat-bubble chat-bubble--bot chat-bubble--thinking">
                <ThoughtLine label="Thinking…" working shimmer showTimer={false} fontSize={14} />
              </div>
            </div>
          )}
          <div ref={endRef} className="chat-feed__end" />
        </div>
      </main>

      <footer className="chat-dock">
        <form
          className="chat-composer"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Message Daniyal's Bot"
            className="chat-composer__input"
            aria-label="Message Daniyal's Bot"
            enterKeyHint="send"
          />
          <button type="submit" className="chat-composer__send" disabled={!input.trim() || isLoading} aria-label="Send message">
            <ArrowUp size={18} aria-hidden="true" />
          </button>
        </form>
      </footer>
    </div>
  );
}

