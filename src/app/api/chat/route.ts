import { NextRequest, NextResponse } from "next/server";
import { generateGroqChatCompletion, type ChatMessage } from "@/lib/groq";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Simple per-IP sliding-window rate limiter (20 requests per 60s) to protect Groq API quota
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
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

export async function POST(req: NextRequest) {
  try {
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "local";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many messages sent in a short time. Please wait a moment and try again." },
        { status: 429, headers: { "Cache-Control": "no-store" } }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const rawMessages = Array.isArray(body.messages) ? body.messages : [];
    const singleMessage =
      typeof body.message === "string" ? body.message.trim() : "";

    const messages: ChatMessage[] =
      rawMessages.length > 0
        ? rawMessages
            .filter(
              (m: unknown): m is ChatMessage =>
                Boolean(m) &&
                typeof m === "object" &&
                "role" in (m as Record<string, unknown>) &&
                "content" in (m as Record<string, unknown>) &&
                typeof (m as Record<string, unknown>).content === "string"
            )
            .map((m: ChatMessage) => ({
              role: m.role === "assistant" ? "assistant" : "user",
              content: m.content.trim().slice(0, 2000),
            }))
            .filter((m: ChatMessage) => m.content.length > 0)
        : singleMessage
          ? [{ role: "user", content: singleMessage.slice(0, 2000) }]
          : [];

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "Please enter a non-empty message." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const lastMessage = messages[messages.length - 1];
    if (lastMessage.role !== "user" || !lastMessage.content.trim()) {
      return NextResponse.json(
        { error: "The latest message must be a valid user question." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const reply = await generateGroqChatCompletion(messages);

    return NextResponse.json(
      {
        reply,
        assistant: "Daniyal's Bot",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error && err.message
        ? err.message
        : "Unable to generate a response right now. Please try again shortly.";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
