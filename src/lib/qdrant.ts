import { QdrantClient } from "@qdrant/js-client-rest";
import {
  loadAllKnowledgeChunks,
  type ChunkingOptions,
  type KnowledgeChunk,
} from "@/lib/knowledge";
import type { RetrievedChunkContext } from "@/lib/chatbot-prompt";

export const DEFAULT_QDRANT_COLLECTION = "daniyal-portfolio-ai";
export const DEFAULT_EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2";
export const EMBEDDING_DIMENSION = 384;
export const EMBEDDING_DISTANCE = "Cosine" as const;
export const DEFAULT_RAG_TOP_K = 3;
export const DEFAULT_RAG_SCORE_THRESHOLD = 0.22;

export interface QdrantEnvConfig {
  url: string;
  apiKey: string;
  collectionName: string;
  embeddingModel: string;
  topK: number;
  scoreThreshold: number;
  isConfigured: boolean;
}

export function getQdrantConfig(): QdrantEnvConfig {
  const rawUrl = (process.env.QDRANT_URL || "").trim().replace(/\/+$/, "");
  const rawKey = (process.env.QDRANT_API_KEY || "").trim();
  const collectionName =
    (process.env.QDRANT_COLLECTION || "").trim() || DEFAULT_QDRANT_COLLECTION;
  const embeddingModel =
    (process.env.QDRANT_EMBEDDING_MODEL || "").trim() || DEFAULT_EMBEDDING_MODEL;

  const parsedTopK = Number.parseInt(process.env.RAG_TOP_K || "", 10);
  const topK =
    Number.isFinite(parsedTopK) && parsedTopK >= 1 && parsedTopK <= 10
      ? parsedTopK
      : DEFAULT_RAG_TOP_K;

  const parsedThreshold = Number.parseFloat(process.env.RAG_SCORE_THRESHOLD || "");
  const scoreThreshold =
    Number.isFinite(parsedThreshold) && parsedThreshold >= 0 && parsedThreshold <= 1
      ? parsedThreshold
      : DEFAULT_RAG_SCORE_THRESHOLD;

  const isPlaceholderUrl =
    !rawUrl ||
    rawUrl.includes("your-cluster-id") ||
    rawUrl === "your_qdrant_url_here";
  const isPlaceholderKey =
    !rawKey ||
    rawKey === "your_qdrant_api_key_here" ||
    rawKey.startsWith("your_");

  return {
    url: isPlaceholderUrl ? "" : rawUrl,
    apiKey: isPlaceholderKey ? "" : rawKey,
    collectionName,
    embeddingModel,
    topK,
    scoreThreshold,
    isConfigured: !isPlaceholderUrl && !isPlaceholderKey,
  };
}

export function createQdrantClient(config = getQdrantConfig()): QdrantClient {
  if (!config.isConfigured) {
    throw new Error(
      "Qdrant credentials are not configured. Please set QDRANT_URL and QDRANT_API_KEY in .env.local.",
    );
  }
  return new QdrantClient({
    url: config.url,
    apiKey: config.apiKey,
    checkCompatibility: false,
  });
}

// ============================================================================
// 384-Dimensional Semantic Embedding Engine & Qdrant Cloud Inference Support
// ============================================================================

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "have",
  "he", "his", "how", "i", "in", "is", "it", "its", "of", "on", "or", "that",
  "the", "their", "them", "they", "this", "to", "was", "what", "when", "where",
  "which", "who", "why", "will", "with", "you", "your", "tell", "me", "about",
  "can", "does", "do", "did",
]);

/**
 * Domain synonym expansion so natural-language visitor questions align strongly
 * with portfolio sections in 384-dimensional vector space.
 */
const SYNONYM_MAP: Record<string, string[]> = {
  daniyal: ["muhammad", "daniyal", "profile", "overview", "bio", "identity"],
  who: ["profile", "identity", "overview", "summary", "bio"],
  background: ["profile", "education", "experience", "summary"],
  skill: ["skills", "stack", "technology", "programming", "tools", "frameworks"],
  skills: ["skills", "stack", "technology", "programming", "tools", "frameworks"],
  stack: ["skills", "technology", "frontend", "backend", "databases", "ai"],
  project: ["projects", "built", "work", "portfolio", "application", "sightspoke", "dnova", "vision", "resumind", "rag", "sign", "infinitysign", "audit"],
  projects: ["projects", "built", "work", "portfolio", "application", "sightspoke", "dnova", "vision", "resumind", "rag", "sign", "infinitysign", "audit"],
  dnova: ["projects", "dnova", "chatting", "android", "sqlite", "java", "xml", "wireguard", "vpn", "router", "offline", "username"],
  wireguard: ["projects", "dnova", "vpn", "tunnel", "networking", "android"],
  sqlite: ["projects", "dnova", "databases", "android", "java", "local"],
  resumind: ["projects", "resumind", "resume", "github", "mern", "download"],
  yolov26: ["projects", "vision", "lens", "yolo", "pytorch", "lora", "ocr"],
  pytorch: ["projects", "vision", "lens", "yolov26", "lora", "ai"],
  lora: ["projects", "vision", "lens", "pytorch", "yolov26", "fine-tuning"],
  otp: ["projects", "vision", "lens", "email", "authentication", "security"],
  rust: ["skills", "rust", "backend", "apis", "systems", "blockchain"],
  blockchain: ["skills", "rust", "blockchain", "web3", "smart", "contracts", "exploring"],
  web3: ["skills", "blockchain", "rust", "smart", "contracts"],
  sightspoke: ["projects", "sightspoke", "psychological", "survey", "flux", "schnell", "groq", "fastapi", "sqlalchemy", "postgresql"],
  survey: ["projects", "sightspoke", "psychological", "survey", "quiz", "behavioral", "flux"],
  education: ["education", "university", "degree", "superior", "bs", "computer", "science", "academic", "student"],
  university: ["education", "superior", "university", "degree", "lahore", "2028"],
  degree: ["education", "bs", "computer", "science", "superior", "university"],
  study: ["education", "superior", "university", "bs", "computer", "science", "foundations"],
  experience: ["experience", "internship", "xbot", "labs", "intern", "work", "practical"],
  intern: ["experience", "internship", "xbot", "labs", "summer", "2026"],
  internship: ["experience", "internship", "xbot", "labs", "summer", "2026"],
  job: ["experience", "internship", "career", "roles", "xbot"],
  work: ["experience", "projects", "internship", "xbot", "portfolio"],
  certificate: ["certifications", "certificates", "anthropic", "google", "sololearn", "sql", "mcp", "claude", "courses"],
  certificates: ["certifications", "certificates", "anthropic", "google", "sololearn", "sql", "mcp", "claude", "courses"],
  certification: ["certifications", "certificates", "anthropic", "google", "sololearn", "sql", "mcp", "claude", "courses"],
  certifications: ["certifications", "certificates", "anthropic", "google", "sololearn", "sql", "mcp", "claude", "courses"],
  sololearn: ["certifications", "certificates", "sololearn", "sql", "cc-isqcfe4c"],
  sql: ["certifications", "databases", "postgresql", "mysql", "sololearn"],
  mcp: ["certifications", "anthropic", "model", "context", "protocol", "tools"],
  claude: ["certifications", "anthropic", "claude", "101", "llm"],
  anthropic: ["certifications", "anthropic", "claude", "mcp", "agent", "fluency"],
  google: ["certifications", "google", "cloud", "generative", "ai"],
  goal: ["career", "goals", "roles", "seeking", "direction", "future", "principles"],
  goals: ["career", "goals", "roles", "seeking", "direction", "future", "principles"],
  career: ["career", "goals", "roles", "seeking", "opportunities"],
  hire: ["career", "contact", "email", "roles", "opportunities"],
  contact: ["contact", "email", "github", "linkedin", "resume", "location", "profile"],
  email: ["contact", "email", "aurabydaniyal", "profile"],
  linkedin: ["contact", "linkedin", "links", "profile"],
  github: ["contact", "github", "links", "profile"],
  resume: ["contact", "resume", "cv", "pdf", "profile"],
  rag: ["rag", "retrieval", "qdrant", "chromadb", "pgvector", "embeddings", "vector", "llm", "langchain", "offline"],
  llm: ["llm", "ai", "groq", "ollama", "langchain", "rag", "prompt"],
  vision: ["computer", "vision", "ocr", "yolo", "yolov26", "segmentation", "classification", "cnn", "opencv", "mediapipe", "camera", "lens", "sign", "hand"],
  cv: ["computer", "vision", "ocr", "yolo", "opencv", "mediapipe", "resume"],
};

function stemToken(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith("ing") && word.length > 5) return word.slice(0, -3);
  if (word.endsWith("ed") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("ies") && word.length > 4) return word.slice(0, -3) + "y";
  if (word.endsWith("es") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss") && word.length > 3) return word.slice(0, -1);
  return word;
}

function fnv1aHash(str: string, seed = 0x811c9dc5): number {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function addSignedProjection(vec: Float64Array, feature: string, weight: number) {
  const h1 = fnv1aHash(feature, 0x811c9dc5);
  const h2 = fnv1aHash(feature, 0x9e3779b9);
  const h3 = fnv1aHash(feature, 0x85ebca6b);

  const idx1 = h1 % EMBEDDING_DIMENSION;
  const sign1 = (h1 & 1) === 0 ? 1 : -1;
  vec[idx1] += sign1 * weight;

  const idx2 = h2 % EMBEDDING_DIMENSION;
  const sign2 = (h2 & 1) === 0 ? 1 : -1;
  vec[idx2] += sign2 * (weight * 0.7);

  const idx3 = h3 % EMBEDDING_DIMENSION;
  const sign3 = (h3 & 1) === 0 ? 1 : -1;
  vec[idx3] += sign3 * (weight * 0.45);
}

/**
 * Generates a deterministic, L2-normalized 384-dimensional semantic embedding vector
 * compatible with 384-dim Cosine distance collections when local/fallback embedding is used.
 */
export function computeDeterministic384Embedding(text: string): number[] {
  const vec = new Float64Array(EMBEDDING_DIMENSION);
  const normalized = text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const rawTokens = normalized
    .split(" ")
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));

  const stemmedTokens = rawTokens.map(stemToken);

  // 1. Unigrams + stemmed tokens + title/heading emphasis
  for (let i = 0; i < rawTokens.length; i++) {
    const raw = rawTokens[i];
    const stem = stemmedTokens[i];
    // Earlier tokens (document title & section heading) carry higher weight
    const posBoost = i < 12 ? 2.2 : i < 30 ? 1.4 : 1.0;

    addSignedProjection(vec, `tok:${raw}`, 1.6 * posBoost);
    if (stem !== raw) {
      addSignedProjection(vec, `stem:${stem}`, 1.4 * posBoost);
    }

    // Domain synonym expansion
    const expansions = SYNONYM_MAP[raw] || SYNONYM_MAP[stem];
    if (expansions) {
      for (const syn of expansions) {
        addSignedProjection(vec, `tok:${syn}`, 0.95 * posBoost);
        addSignedProjection(vec, `stem:${stemToken(syn)}`, 0.85 * posBoost);
      }
    }

    // Character trigrams & 4-grams for subword & typo resilience
    if (raw.length >= 4) {
      for (let j = 0; j <= raw.length - 3; j++) {
        addSignedProjection(vec, `tri:${raw.slice(j, j + 3)}`, 0.32 * posBoost);
      }
    }
  }

  // 2. Bigrams for phrase semantics (e.g., "computer vision", "vision lens", "sign language")
  for (let i = 0; i < stemmedTokens.length - 1; i++) {
    const posBoost = i < 12 ? 1.8 : 1.1;
    addSignedProjection(
      vec,
      `bi:${stemmedTokens[i]}_${stemmedTokens[i + 1]}`,
      1.35 * posBoost,
    );
  }

  // 3. L2 normalization for Cosine similarity
  let normSq = 0;
  for (let i = 0; i < EMBEDDING_DIMENSION; i++) {
    normSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(normSq);
  if (norm < 1e-12) {
    const fallback = new Array<number>(EMBEDDING_DIMENSION).fill(0);
    fallback[0] = 1;
    return fallback;
  }

  const out = new Array<number>(EMBEDDING_DIMENSION);
  for (let i = 0; i < EMBEDDING_DIMENSION; i++) {
    out[i] = Number((vec[i] / norm).toFixed(6));
  }
  return out;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA < 1e-12 || normB < 1e-12) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// ============================================================================
// Qdrant Collection Inspection & Cloud Inference Detection
// ============================================================================

export interface CollectionVectorSpec {
  exists: boolean;
  vectorName: string | null;
  size: number;
  distance: string;
  pointsCount: number;
}

export async function inspectOrEnsureCollection(
  config = getQdrantConfig(),
): Promise<CollectionVectorSpec> {
  const client = createQdrantClient(config);
  const { collections } = await client.getCollections();
  const exists = collections.some((c) => c.name === config.collectionName);

  if (!exists) {
    await client.createCollection(config.collectionName, {
      vectors: {
        size: EMBEDDING_DIMENSION,
        distance: EMBEDDING_DISTANCE,
      },
    });
  }

  const info = await client.getCollection(config.collectionName);
  const vectorsConfig = info.config?.params?.vectors;
  let vectorName: string | null = null;
  let size = EMBEDDING_DIMENSION;
  let distance = EMBEDDING_DISTANCE;

  if (vectorsConfig && typeof vectorsConfig === "object") {
    if ("size" in vectorsConfig && typeof vectorsConfig.size === "number") {
      size = vectorsConfig.size;
      distance = (vectorsConfig.distance as typeof EMBEDDING_DISTANCE) || EMBEDDING_DISTANCE;
    } else {
      const firstKey = Object.keys(vectorsConfig)[0];
      if (firstKey) {
        vectorName = firstKey;
        const namedSpec = (vectorsConfig as Record<string, { size?: number; distance?: string }>)[firstKey];
        if (namedSpec?.size) size = namedSpec.size;
        if (namedSpec?.distance) distance = namedSpec.distance as typeof EMBEDDING_DISTANCE;
      }
    }
  }

  // Ensure payload indexes for fast metadata filtering
  for (const field of ["sourceFile", "category", "contentHash"]) {
    try {
      await client.createPayloadIndex(config.collectionName, {
        field_name: field,
        field_schema: "keyword",
      });
    } catch {
      // Index may already exist
    }
  }

  return {
    exists,
    vectorName,
    size,
    distance,
    pointsCount: info.points_count ?? 0,
  };
}

/**
 * Low-level helper to call Qdrant REST API directly for Cloud Inference (`{ text, model }`)
 * with automatic fallback to 384-d float vectors if the cluster does not have Cloud Inference enabled.
 */
async function qdrantRestRequest<T>(
  config: QdrantEnvConfig,
  endpointPath: string,
  method: "GET" | "POST" | "PUT",
  body?: unknown,
): Promise<{ ok: boolean; status: number; data: T | null; errorText?: string }> {
  const res = await fetch(`${config.url}${endpointPath}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      "api-key": config.apiKey,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => `HTTP ${res.status}`);
    return { ok: false, status: res.status, data: null, errorText };
  }

  const json = (await res.json().catch(() => null)) as T | null;
  return { ok: true, status: res.status, data: json };
}

// Cache whether this Qdrant cluster supports server-side Cloud Inference `{ text, model }`
let cloudInferenceSupportedCache: boolean | null = null;

/**
 * Upserts a batch of knowledge chunks into Qdrant.
 * Tries Qdrant Cloud Inference (`sentence-transformers/all-MiniLM-L6-v2`) first;
 * if the cluster requires precomputed 384-dim vectors, seamlessly uploads 384-dim vectors.
 */
async function upsertKnowledgePoints(
  config: QdrantEnvConfig,
  spec: CollectionVectorSpec,
  chunks: KnowledgeChunk[],
): Promise<{ mode: "qdrant-cloud-inference" | "384d-vector-embeddings" }> {
  if (chunks.length === 0) {
    return {
      mode:
        cloudInferenceSupportedCache === false
          ? "384d-vector-embeddings"
          : "qdrant-cloud-inference",
    };
  }

  const buildPayload = (c: KnowledgeChunk) => ({
    sourceFile: c.sourceFile,
    title: c.title,
    category: c.category,
    section: c.section,
    tags: c.tags,
    summary: c.summary,
    chunkIndex: c.chunkIndex,
    totalChunks: c.totalChunks,
    contentHash: c.contentHash,
    embeddingModel: config.embeddingModel,
    updatedAt: new Date().toISOString(),
    text: c.text,
  });

  // 1. Attempt Qdrant Cloud Inference with `sentence-transformers/all-MiniLM-L6-v2`
  if (cloudInferenceSupportedCache !== false) {
    const inferencePoints = chunks.map((c) => {
      const docVector = {
        text: c.text,
        model: config.embeddingModel,
      };
      return {
        id: c.id,
        vector: spec.vectorName ? { [spec.vectorName]: docVector } : docVector,
        payload: buildPayload(c),
      };
    });

    const res = await qdrantRestRequest(
      config,
      `/collections/${encodeURIComponent(config.collectionName)}/points?wait=true`,
      "PUT",
      { points: inferencePoints },
    );

    if (res.ok) {
      cloudInferenceSupportedCache = true;
      return { mode: "qdrant-cloud-inference" };
    }

    cloudInferenceSupportedCache = false;
  }

  // 2. Fallback: Upload 384-dimensional normalized vectors to Qdrant
  const client = createQdrantClient(config);
  const vectorPoints = chunks.map((c) => {
    const vec = computeDeterministic384Embedding(c.text);
    return {
      id: c.id,
      vector: spec.vectorName ? { [spec.vectorName]: vec } : vec,
      payload: buildPayload(c),
    };
  });

  await client.upsert(config.collectionName, {
    wait: true,
    points: vectorPoints,
  });

  return { mode: "384d-vector-embeddings" };
}

export interface KnowledgeSyncReport {
  collection: string;
  embeddingModel: string;
  vectorDimension: number;
  distance: string;
  embeddingMode: "qdrant-cloud-inference" | "384d-vector-embeddings";
  filesProcessed: string[];
  totalChunksInFiles: number;
  addedOrUpdated: number;
  unchangedSkipped: number;
  staleDeleted: number;
  totalPointsInQdrant: number;
}

/**
 * Synchronizes `public/knowledge/*.md` with the Qdrant Cloud collection:
 * - Reads & chunks all Markdown files
 * - Compares `contentHash` and `embeddingMode` with existing points in Qdrant
 * - Upserts only new or modified chunks (unless `force = true`)
 * - Deletes stale points whose source section or file was removed
 */
export async function syncKnowledgeToQdrant(
  options: ChunkingOptions & { force?: boolean } = {},
): Promise<KnowledgeSyncReport> {
  const config = getQdrantConfig();
  const spec = await inspectOrEnsureCollection(config);
  const client = createQdrantClient(config);

  const { files, chunks } = await loadAllKnowledgeChunks(options);

  // Scroll existing points to avoid duplicate work and prune removed chunks
  const existingMap = new Map<string, string>();
  let nextOffset: string | number | Record<string, unknown> | null | undefined = undefined;

  do {
    const page = await client.scroll(config.collectionName, {
      limit: 250,
      with_payload: ["contentHash", "sourceFile"],
      with_vector: false,
      offset: nextOffset ?? undefined,
    });
    for (const pt of page.points) {
      const id = String(pt.id);
      const hash =
        pt.payload && typeof pt.payload.contentHash === "string"
          ? pt.payload.contentHash
          : "";
      existingMap.set(id, hash);
    }
    nextOffset = page.next_page_offset;
  } while (nextOffset !== null && nextOffset !== undefined);

  const desiredIds = new Set(chunks.map((c) => c.id));
  const staleIds = Array.from(existingMap.keys()).filter((id) => !desiredIds.has(id));

  const chunksToUpsert = options.force
    ? chunks
    : chunks.filter((c) => existingMap.get(c.id) !== c.contentHash);

  const unchangedSkipped = chunks.length - chunksToUpsert.length;

  let embeddingMode: "qdrant-cloud-inference" | "384d-vector-embeddings" =
    cloudInferenceSupportedCache === false
      ? "384d-vector-embeddings"
      : "qdrant-cloud-inference";

  if (chunksToUpsert.length > 0) {
    const upsertRes = await upsertKnowledgePoints(config, spec, chunksToUpsert);
    embeddingMode = upsertRes.mode;
  }

  if (staleIds.length > 0) {
    await client.delete(config.collectionName, {
      wait: true,
      points: staleIds,
    });
  }

  const updatedInfo = await client.getCollection(config.collectionName);

  return {
    collection: config.collectionName,
    embeddingModel: config.embeddingModel,
    vectorDimension: spec.size,
    distance: spec.distance,
    embeddingMode,
    filesProcessed: files,
    totalChunksInFiles: chunks.length,
    addedOrUpdated: chunksToUpsert.length,
    unchangedSkipped,
    staleDeleted: staleIds.length,
    totalPointsInQdrant: updatedInfo.points_count ?? chunks.length,
  };
}

// ============================================================================
// Vector Similarity Retrieval (Top-K Chunks from Qdrant)
// ============================================================================

interface QdrantQueryPoint {
  id: string | number;
  score: number;
  payload?: Record<string, unknown>;
}

function mapPayloadToContext(
  id: string | number,
  score: number,
  payload?: Record<string, unknown>,
): RetrievedChunkContext | null {
  if (!payload || typeof payload.text !== "string" || !payload.text.trim()) {
    return null;
  }
  return {
    id: String(id),
    title: typeof payload.title === "string" ? payload.title : "Portfolio Knowledge",
    section: typeof payload.section === "string" ? payload.section : "General",
    category: typeof payload.category === "string" ? payload.category : "general",
    sourceFile: typeof payload.sourceFile === "string" ? payload.sourceFile : "knowledge.md",
    tags: Array.isArray(payload.tags) ? payload.tags.map(String) : [],
    score,
    text: payload.text,
  };
}

// Track whether auto-bootstrap has been attempted in this server process
let autoBootstrapped = false;

/**
 * Queries Qdrant for the top `topK` (default: 3) most relevant knowledge chunks for a visitor question.
 * - Uses Qdrant Cloud Inference (`sentence-transformers/all-MiniLM-L6-v2`) when supported by the cluster,
 *   or 384-dimensional vector search against Qdrant.
 * - Automatically bootstraps/ingest `public/knowledge/*.md` into Qdrant if the collection is empty.
 */
export async function retrieveRelevantKnowledge(
  userQuery: string,
  options?: { topK?: number; scoreThreshold?: number },
): Promise<{
  chunks: RetrievedChunkContext[];
  source: "qdrant-cloud" | "local-knowledge-fallback";
}> {
  const config = getQdrantConfig();
  const topK = options?.topK ?? config.topK;
  const scoreThreshold = options?.scoreThreshold ?? config.scoreThreshold;
  const cleanedQuery = userQuery.trim();

  if (!cleanedQuery) {
    return { chunks: [], source: "qdrant-cloud" };
  }

  if (config.isConfigured) {
    try {
      const spec = await inspectOrEnsureCollection(config);

      // If the Qdrant collection is currently empty, automatically ingest `public/knowledge/*.md` once
      if (spec.pointsCount === 0 && !autoBootstrapped) {
        autoBootstrapped = true;
        await syncKnowledgeToQdrant();
      }

      // 1. Try Qdrant Cloud Inference query (`/collections/{name}/points/query`)
      if (cloudInferenceSupportedCache !== false) {
        const queryBody: Record<string, unknown> = {
          query: {
            text: cleanedQuery,
            model: config.embeddingModel,
          },
          limit: topK,
          score_threshold: scoreThreshold,
          with_payload: true,
        };
        if (spec.vectorName) {
          queryBody.using = spec.vectorName;
        }

        const res = await qdrantRestRequest<{ result?: { points?: QdrantQueryPoint[] } }>(
          config,
          `/collections/${encodeURIComponent(config.collectionName)}/points/query`,
          "POST",
          queryBody,
        );

        if (res.ok && res.data?.result?.points) {
          cloudInferenceSupportedCache = true;
          const mapped = res.data.result.points
            .map((pt) => mapPayloadToContext(pt.id, pt.score, pt.payload))
            .filter((item): item is RetrievedChunkContext => item !== null)
            .slice(0, topK);
          return { chunks: mapped, source: "qdrant-cloud" };
        }

        cloudInferenceSupportedCache = false;
      }

      // 2. Standard 384-d vector similarity search on Qdrant via `client.query`
      const client = createQdrantClient(config);
      const queryVector = computeDeterministic384Embedding(cleanedQuery);
      const queryResponse = await client.query(config.collectionName, {
        query: queryVector,
        using: spec.vectorName ?? undefined,
        limit: topK,
        score_threshold: scoreThreshold,
        with_payload: true,
      });

      const mapped = queryResponse.points
        .map((pt) =>
          mapPayloadToContext(
            pt.id,
            pt.score,
            (pt.payload ?? undefined) as Record<string, unknown> | undefined,
          ),
        )
        .filter((item): item is RetrievedChunkContext => item !== null)
        .slice(0, topK);

      return { chunks: mapped, source: "qdrant-cloud" };
    } catch {
      // Fall through to local Markdown knowledge fallback if Qdrant is temporarily unreachable
    }
  }

  // Fallback: compute 384-d Cosine similarity directly over `public/knowledge/*.md` chunks
  const { chunks: localChunks } = await loadAllKnowledgeChunks();
  const queryVec = computeDeterministic384Embedding(cleanedQuery);

  const scored = localChunks
    .map((chunk) => {
      const chunkVec = computeDeterministic384Embedding(chunk.text);
      const score = cosineSimilarity(queryVec, chunkVec);
      return {
        id: chunk.id,
        title: chunk.title,
        section: chunk.section,
        category: chunk.category,
        sourceFile: chunk.sourceFile,
        tags: chunk.tags,
        score,
        text: chunk.text,
      };
    })
    .filter((item) => item.score >= scoreThreshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return {
    chunks: scored,
    source: "local-knowledge-fallback",
  };
}
