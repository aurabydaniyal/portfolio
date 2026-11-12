import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getQdrantConfig, syncKnowledgeToQdrant } from "@/lib/qdrant";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest): boolean {
  const configuredSecret = (process.env.RAG_SYNC_SECRET || "").trim();
  const qdrantKey = getQdrantConfig().apiKey;
  const expectedSecret =
    configuredSecret && !configuredSecret.startsWith("your_")
      ? configuredSecret
      : qdrantKey;

  if (!expectedSecret) return false;

  const authHeader = (req.headers.get("authorization") || "").trim();
  const bearerToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const headerToken = (req.headers.get("x-rag-sync-secret") || "").trim();
  const provided = bearerToken || headerToken;

  if (!provided) return false;

  const a = Buffer.from(provided);
  const b = Buffer.from(expectedSecret);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { error: "Unauthorized. Valid knowledge synchronization credentials are required." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const force = Boolean(body && typeof body === "object" && (body as { force?: boolean }).force);
    const report = await syncKnowledgeToQdrant({ force });

    return NextResponse.json(
      {
        status: "ok",
        report,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err: unknown) {
    const safeMessage =
      err instanceof Error && err.message
        ? err.message
        : "Failed to synchronize knowledge with Qdrant.";
    return NextResponse.json(
      { error: safeMessage },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

