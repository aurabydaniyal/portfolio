import { NextRequest, NextResponse } from "next/server";
import { generateGroqChatCompletion, type ChatMessage } from "@/lib/groq";
import { getQdrantConfig, retrieveRelevantKnowledge } from "@/lib/qdrant";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Per-IP sliding-window rate limiter (20 requests per 60s) to protect Groq & Qdrant quotas
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const MAX_BODY_BYTES = 32_768;
const MAX_MESSAGE_CHARS = 1_500;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_WINDOW_MS;
  const recent = (ipHits.get(ip) || []).filter((ts) => ts > windowStart);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  if (ipHits.size > 500) {
    const firstKey = ipHits.keys().next().value;
    if (firstKey) ipHits.delete(firstKey);
  }
  return false;
}

function sanitizeInputText(input: string): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, MAX_MESSAGE_CHARS);
}

export async function POST(req: NextRequest) {
  try {
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "local";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many messages sent in a short time. Please wait a moment and try again." },
        { status: 429, headers: { "Cache-Control": "no-store" } },
      );
    }

    const contentLength = Number.parseInt(req.headers.get("content-length") || "0", 10);
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Request payload is too large." },
        { status: 413, headers: { "Cache-Control": "no-store" } },
      );
    }

    const rawText = await req.text().catch(() => "");
    if (!rawText || rawText.length > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Invalid or oversized request payload." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    let body: Record<string, unknown> | null = null;
    try {
      body = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      body = null;
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid JSON payload." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const rawMessages = Array.isArray(body.messages) ? body.messages : [];
    const singleMessage =
      typeof body.message === "string" ? sanitizeInputText(body.message) : "";

    const messages: ChatMessage[] =
      rawMessages.length > 0
        ? rawMessages
            .slice(-12)
            .filter(
              (m: unknown): m is ChatMessage =>
                Boolean(m) &&
                typeof m === "object" &&
                "role" in (m as Record<string, unknown>) &&
                "content" in (m as Record<string, unknown>) &&
                typeof (m as Record<string, unknown>).content === "string",
            )
            .map((m: ChatMessage) => ({
              role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
              content: sanitizeInputText(m.content),
            }))
            .filter((m: ChatMessage) => m.content.length > 0)
        : singleMessage
          ? [{ role: "user", content: singleMessage }]
          : [];

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "Please enter a non-empty message." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const lastMessage = messages[messages.length - 1];
    if (lastMessage.role !== "user" || !lastMessage.content) {
      return NextResponse.json(
        { error: "The latest message must be a valid user question." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    // Retrieve top-K (default: 3) relevant knowledge chunks from Qdrant
    const { topK, scoreThreshold } = getQdrantConfig();
    const { chunks } = await retrieveRelevantKnowledge(lastMessage.content, {
      topK,
      scoreThreshold,
    });

    // Generate context-grounded response via Groq
    const topChunks = chunks.slice(0, topK);
    const reply = await generateGroqChatCompletion(messages, topChunks);

    return NextResponse.json(
      {
        reply,
        assistant: "DETA AI",
        // Public knowledge-base section labels only (the source files are already public); used for the UI trace
        sources: topChunks.map((c) => ({
          section: c.section,
          category: c.category,
          score: Number(c.score.toFixed(2)),
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : "";
    const isKnownClientSafe =
      rawMsg.startsWith("The AI service") ||
      rawMsg.startsWith("Rate limit reached") ||
      rawMsg.startsWith("Unable to generate a response");
    const safeMessage = isKnownClientSafe
      ? rawMsg
      : "Unable to generate a response right now. Please try again shortly.";
    return NextResponse.json(
      { error: safeMessage },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
