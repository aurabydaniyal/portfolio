import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { QdrantClient } from "@qdrant/js-client-rest";

const EMBEDDING_DIMENSION = 384;
const EMBEDDING_DISTANCE = "Cosine";
const DEFAULT_COLLECTION = "daniyal-portfolio-ai";
const DEFAULT_MODEL = "sentence-transformers/all-MiniLM-L6-v2";

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "have",
  "he", "his", "how", "i", "in", "is", "it", "its", "of", "on", "or", "that",
  "the", "their", "them", "they", "this", "to", "was", "what", "when", "where",
  "which", "who", "why", "will", "with", "you", "your", "tell", "me", "about",
  "can", "does", "do", "did",
]);

const SYNONYM_MAP = {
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

function stemToken(word) {
  if (word.length <= 3) return word;
  if (word.endsWith("ing") && word.length > 5) return word.slice(0, -3);
  if (word.endsWith("ed") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("ies") && word.length > 4) return word.slice(0, -3) + "y";
  if (word.endsWith("es") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss") && word.length > 3) return word.slice(0, -1);
  return word;
}

function fnv1aHash(str, seed = 0x811c9dc5) {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function addSignedProjection(vec, feature, weight) {
  const h1 = fnv1aHash(feature, 0x811c9dc5);
  const h2 = fnv1aHash(feature, 0x9e3779b9);
  const h3 = fnv1aHash(feature, 0x85ebca6b);

  vec[h1 % EMBEDDING_DIMENSION] += ((h1 & 1) === 0 ? 1 : -1) * weight;
  vec[h2 % EMBEDDING_DIMENSION] += ((h2 & 1) === 0 ? 1 : -1) * (weight * 0.7);
  vec[h3 % EMBEDDING_DIMENSION] += ((h3 & 1) === 0 ? 1 : -1) * (weight * 0.45);
}

function computeDeterministic384Embedding(text) {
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

  for (let i = 0; i < rawTokens.length; i++) {
    const raw = rawTokens[i];
    const stem = stemmedTokens[i];
    const posBoost = i < 12 ? 2.2 : i < 30 ? 1.4 : 1.0;

    addSignedProjection(vec, `tok:${raw}`, 1.6 * posBoost);
    if (stem !== raw) addSignedProjection(vec, `stem:${stem}`, 1.4 * posBoost);

    const expansions = SYNONYM_MAP[raw] || SYNONYM_MAP[stem];
    if (expansions) {
      for (const syn of expansions) {
        addSignedProjection(vec, `tok:${syn}`, 0.95 * posBoost);
        addSignedProjection(vec, `stem:${stemToken(syn)}`, 0.85 * posBoost);
      }
    }

    if (raw.length >= 4) {
      for (let j = 0; j <= raw.length - 3; j++) {
        addSignedProjection(vec, `tri:${raw.slice(j, j + 3)}`, 0.32 * posBoost);
      }
    }
  }

  for (let i = 0; i < stemmedTokens.length - 1; i++) {
    const posBoost = i < 12 ? 1.8 : 1.1;
    addSignedProjection(vec, `bi:${stemmedTokens[i]}_${stemmedTokens[i + 1]}`, 1.35 * posBoost);
  }

  let normSq = 0;
  for (let i = 0; i < EMBEDDING_DIMENSION; i++) normSq += vec[i] * vec[i];
  const norm = Math.sqrt(normSq) || 1;
  return Array.from(vec, (v) => Number((v / norm).toFixed(6)));
}

function deterministicUuid(key) {
  const hash = crypto.createHash("sha256").update(`daniyal-portfolio-rag:${key}`).digest("hex");
  const p1 = hash.slice(0, 8);
  const p2 = hash.slice(8, 12);
  const p3 = "5" + hash.slice(13, 16);
  const variant = ((parseInt(hash.slice(16, 18), 16) & 0x3f) | 0x80).toString(16).padStart(2, "0");
  const p4 = variant + hash.slice(18, 20);
  const p5 = hash.slice(20, 32);
  return `${p1}-${p2}-${p3}-${p4}-${p5}`;
}

function parseMarkdownFrontmatter(rawContent, fallbackFileName) {
  const normalized = rawContent.replace(/\r\n/g, "\n").trim();
  const baseName = path.basename(fallbackFileName, ".md");
  const frontmatter = {
    title: baseName.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    category: baseName.toLowerCase(),
    tags: [baseName.toLowerCase()],
    summary: "",
  };

  if (!normalized.startsWith("---\n")) return { frontmatter, body: normalized };
  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) return { frontmatter, body: normalized };

  const yamlBlock = normalized.slice(4, endIdx).trim();
  const body = normalized.slice(endIdx + 5).trim();

  for (const line of yamlBlock.split("\n")) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    const rawVal = line.slice(colonIdx + 1).trim();
    if (key === "title") frontmatter.title = rawVal.replace(/^["']|["']$/g, "").trim() || frontmatter.title;
    else if (key === "category") frontmatter.category = rawVal.replace(/^["']|["']$/g, "").trim().toLowerCase() || frontmatter.category;
    else if (key === "summary") frontmatter.summary = rawVal.replace(/^["']|["']$/g, "").trim();
    else if (key === "tags") {
      const m = rawVal.match(/^\[(.*)\]$/);
      if (m) {
        frontmatter.tags = m[1]
          .split(",")
          .map((t) => t.replace(/^[\s"']+|[\s"']+$/g, "").toLowerCase())
          .filter(Boolean);
      }
    }
  }
  return { frontmatter, body };
}

function splitTextWithOverlap(text, maxChars = 900, overlapChars = 140) {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) return [cleaned];
  const paragraphs = cleaned.split(/\n{2,}/);
  const chunks = [];
  let current = "";

  for (const para of paragraphs) {
    const candidate = current ? `${current}\n\n${para}` : para;
    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }
    if (current) {
      chunks.push(current.trim());
      const tail = current.slice(Math.max(0, current.length - overlapChars)).trim();
      const firstNewline = tail.indexOf("\n");
      const cleanTail = firstNewline !== -1 ? tail.slice(firstNewline + 1).trim() : tail;
      current = cleanTail ? `${cleanTail}\n\n${para}` : para;
    } else {
      current = para;
    }
    while (current.length > maxChars) {
      let splitAt = current.lastIndexOf("\n", maxChars);
      if (splitAt < maxChars * 0.4) splitAt = maxChars;
      chunks.push(current.slice(0, splitAt).trim());
      current = current.slice(Math.max(0, splitAt - overlapChars)).trim();
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

function chunkMarkdownDocument(sourceFile, rawMarkdown) {
  const { frontmatter, body } = parseMarkdownFrontmatter(rawMarkdown, sourceFile);
  const lines = body.split("\n");
  let docHeading = frontmatter.title;
  const contentLines = [];

  for (const line of lines) {
    if (line.startsWith("# ") && docHeading === frontmatter.title) {
      docHeading = line.replace(/^#\s+/, "").trim() || frontmatter.title;
      continue;
    }
    contentLines.push(line);
  }

  const sections = [];
  let currentSectionTitle = "Overview";
  let currentBuffer = [];

  for (const line of contentLines) {
    if (line.startsWith("## ")) {
      const textSoFar = currentBuffer.join("\n").trim();
      if (textSoFar) sections.push({ sectionTitle: currentSectionTitle, content: textSoFar });
      currentSectionTitle = line.replace(/^##\s+/, "").trim();
      currentBuffer = [];
    } else {
      currentBuffer.push(line);
    }
  }
  const trailing = currentBuffer.join("\n").trim();
  if (trailing) sections.push({ sectionTitle: currentSectionTitle, content: trailing });

  const preliminary = [];
  for (const sec of sections) {
    const subChunks = splitTextWithOverlap(sec.content);
    subChunks.forEach((sub, idx) => {
      const partSuffix = subChunks.length > 1 ? ` (Part ${idx + 1}/${subChunks.length})` : "";
      const sectionLabel = `${sec.sectionTitle}${partSuffix}`;
      preliminary.push({
        section: sectionLabel,
        text: `${docHeading} — ${sectionLabel}\n${sub}`,
      });
    });
  }

  return preliminary.map((item, chunkIndex) => {
    const id = deterministicUuid(`${sourceFile}::${chunkIndex}::${item.section}`);
    const contentHash = crypto
      .createHash("sha256")
      .update(
        JSON.stringify({
          sourceFile,
          title: frontmatter.title,
          category: frontmatter.category,
          section: item.section,
          tags: frontmatter.tags,
          text: item.text,
        }),
      )
      .digest("hex");

    return {
      id,
      sourceFile,
      title: frontmatter.title,
      category: frontmatter.category,
      section: item.section,
      tags: frontmatter.tags,
      summary: frontmatter.summary,
      chunkIndex,
      totalChunks: preliminary.length,
      contentHash,
      text: item.text,
    };
  });
}

async function loadEnvFiles() {
  for (const envName of [".env.local", ".env"]) {
    try {
      const fullPath = path.join(process.cwd(), envName);
      const text = await fs.readFile(fullPath, "utf-8");
      for (const rawLine of text.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) continue;
        const eqIdx = line.indexOf("=");
        if (eqIdx === -1) continue;
        const key = line.slice(0, eqIdx).trim();
        const val = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
        if (!process.env[key]) process.env[key] = val;
      }
    } catch {
      // ignore missing env file
    }
  }
}

async function main() {
  await loadEnvFiles();
  const force = process.argv.includes("--force");

  const knowledgeDir = path.join(process.cwd(), "public", "knowledge");
  const entries = await fs.readdir(knowledgeDir, { withFileTypes: true });
  const mdFiles = entries
    .filter((e) => e.isFile() && e.name.toLowerCase().endsWith(".md") && !e.name.toLowerCase().startsWith("readme"))
    .map((e) => e.name)
    .sort();

  const allChunks = [];
  for (const f of mdFiles) {
    const raw = await fs.readFile(path.join(knowledgeDir, f), "utf-8");
    allChunks.push(...chunkMarkdownDocument(f, raw));
  }

  console.log(`[RAG Sync] Processed ${mdFiles.length} Markdown files -> ${allChunks.length} semantic chunks.`);

  const url = (process.env.QDRANT_URL || "").trim().replace(/\/+$/, "");
  const apiKey = (process.env.QDRANT_API_KEY || "").trim();
  const collectionName = (process.env.QDRANT_COLLECTION || "").trim() || DEFAULT_COLLECTION;
  const embeddingModel = (process.env.QDRANT_EMBEDDING_MODEL || "").trim() || DEFAULT_MODEL;

  if (!url || !apiKey || url.includes("your-cluster-id") || apiKey.startsWith("your_")) {
    console.error(
      "[RAG Sync] QDRANT_URL and QDRANT_API_KEY are not yet saved in .env.local. Please save .env.local with your Qdrant credentials and re-run `npm run rag:sync`.",
    );
    process.exitCode = 1;
    return;
  }

  const client = new QdrantClient({ url, apiKey, checkCompatibility: false });
  const { collections } = await client.getCollections();
  const exists = collections.some((c) => c.name === collectionName);

  if (!exists) {
    console.log(`[RAG Sync] Creating Qdrant collection "${collectionName}" (384d, ${EMBEDDING_DISTANCE})...`);
    await client.createCollection(collectionName, {
      vectors: { size: EMBEDDING_DIMENSION, distance: EMBEDDING_DISTANCE },
    });
  }

  const info = await client.getCollection(collectionName);
  const vectorsConfig = info.config?.params?.vectors;
  let vectorName = null;
  if (vectorsConfig && typeof vectorsConfig === "object" && !("size" in vectorsConfig)) {
    vectorName = Object.keys(vectorsConfig)[0] || null;
  }

  for (const field of ["sourceFile", "category", "contentHash"]) {
    try {
      await client.createPayloadIndex(collectionName, { field_name: field, field_schema: "keyword" });
    } catch {
      // ignore if index exists
    }
  }

  const existingMap = new Map();
  let nextOffset = undefined;
  do {
    const page = await client.scroll(collectionName, {
      limit: 250,
      with_payload: ["contentHash"],
      with_vector: false,
      offset: nextOffset,
    });
    for (const pt of page.points) {
      existingMap.set(String(pt.id), pt.payload?.contentHash || "");
    }
    nextOffset = page.next_page_offset;
  } while (nextOffset !== null && nextOffset !== undefined);

  const desiredIds = new Set(allChunks.map((c) => c.id));
  const staleIds = Array.from(existingMap.keys()).filter((id) => !desiredIds.has(id));
  const chunksToUpsert = force
    ? allChunks
    : allChunks.filter((c) => existingMap.get(c.id) !== c.contentHash);

  let mode = "qdrant-cloud-inference";
  if (chunksToUpsert.length > 0) {
    const buildPayload = (c) => ({
      sourceFile: c.sourceFile,
      title: c.title,
      category: c.category,
      section: c.section,
      tags: c.tags,
      summary: c.summary,
      chunkIndex: c.chunkIndex,
      totalChunks: c.totalChunks,
      contentHash: c.contentHash,
      embeddingModel,
      updatedAt: new Date().toISOString(),
      text: c.text,
    });

    const inferencePoints = chunksToUpsert.map((c) => {
      const docVec = { text: c.text, model: embeddingModel };
      return {
        id: c.id,
        vector: vectorName ? { [vectorName]: docVec } : docVec,
        payload: buildPayload(c),
      };
    });

    const inferRes = await fetch(`${url}/collections/${encodeURIComponent(collectionName)}/points?wait=true`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "api-key": apiKey },
      body: JSON.stringify({ points: inferencePoints }),
    });

    if (!inferRes.ok) {
      mode = "384d-vector-embeddings";
      const vectorPoints = chunksToUpsert.map((c) => {
        const vec = computeDeterministic384Embedding(c.text);
        return {
          id: c.id,
          vector: vectorName ? { [vectorName]: vec } : vec,
          payload: buildPayload(c),
        };
      });
      await client.upsert(collectionName, { wait: true, points: vectorPoints });
    }
  }

  if (staleIds.length > 0) {
    await client.delete(collectionName, { wait: true, points: staleIds });
  }

  const finalInfo = await client.getCollection(collectionName);
  console.log(
    JSON.stringify(
      {
        status: "synchronized",
        collection: collectionName,
        embeddingModel,
        embeddingMode: mode,
        filesProcessed: mdFiles.length,
        totalChunks: allChunks.length,
        addedOrUpdated: chunksToUpsert.length,
        unchangedSkipped: allChunks.length - chunksToUpsert.length,
        staleDeleted: staleIds.length,
        pointsInQdrant: finalInfo.points_count ?? allChunks.length,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error("[RAG Sync] Error:", err.message || err);
  process.exitCode = 1;
});

