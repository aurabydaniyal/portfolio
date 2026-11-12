import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

export interface KnowledgeFrontmatter {
  title: string;
  category: string;
  tags: string[];
  summary: string;
}

export interface KnowledgeChunk {
  /** Deterministic UUID v4/v5-formatted ID for Qdrant point storage */
  id: string;
  /** Original Markdown filename inside public/knowledge (e.g., "projects.md") */
  sourceFile: string;
  /** Document title from frontmatter or H1 */
  title: string;
  /** Logical category (e.g., "profile", "skills", "projects", "education", "experience", "certifications", "career-goals") */
  category: string;
  /** Section heading within the Markdown file */
  section: string;
  /** Searchable tags array */
  tags: string[];
  /** Document summary */
  summary: string;
  /** 0-based index of this chunk within its source file */
  chunkIndex: number;
  /** Total chunks generated for this source file */
  totalChunks: number;
  /** SHA-256 hash of the chunk text + metadata for change detection */
  contentHash: string;
  /** Context-enriched chunk text stored in payload and used for embedding */
  text: string;
}

export interface ChunkingOptions {
  /** Maximum characters per chunk body before splitting with overlap (default: 900) */
  maxChunkChars?: number;
  /** Character overlap between sub-chunks when a section exceeds maxChunkChars (default: 140) */
  overlapChars?: number;
  /** Knowledge directory path (defaults to `<cwd>/public/knowledge`) */
  knowledgeDir?: string;
}

const DEFAULT_MAX_CHUNK_CHARS = 900;
const DEFAULT_OVERLAP_CHARS = 140;

/**
 * Generates a deterministic UUID from a unique string key so re-ingesting
 * the same knowledge chunk updates the existing point in Qdrant instead of duplicating it.
 */
export function deterministicUuid(key: string): string {
  const hash = crypto.createHash("sha256").update(`daniyal-portfolio-rag:${key}`).digest("hex");
  const p1 = hash.slice(0, 8);
  const p2 = hash.slice(8, 12);
  const p3 = "5" + hash.slice(13, 16);
  const variant = ((parseInt(hash.slice(16, 18), 16) & 0x3f) | 0x80).toString(16).padStart(2, "0");
  const p4 = variant + hash.slice(18, 20);
  const p5 = hash.slice(20, 32);
  return `${p1}-${p2}-${p3}-${p4}-${p5}`;
}

/**
 * Parses simple YAML frontmatter from a Markdown file without external dependencies.
 */
export function parseMarkdownFrontmatter(
  rawContent: string,
  fallbackFileName: string,
): { frontmatter: KnowledgeFrontmatter; body: string } {
  const normalized = rawContent.replace(/\r\n/g, "\n").trim();
  const baseName = path.basename(fallbackFileName, ".md");

  const defaultFrontmatter: KnowledgeFrontmatter = {
    title: baseName.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    category: baseName.toLowerCase(),
    tags: [baseName.toLowerCase()],
    summary: "",
  };

  if (!normalized.startsWith("---\n")) {
    return { frontmatter: defaultFrontmatter, body: normalized };
  }

  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) {
    return { frontmatter: defaultFrontmatter, body: normalized };
  }

  const yamlBlock = normalized.slice(4, endIdx).trim();
  const body = normalized.slice(endIdx + 5).trim();
  const frontmatter = { ...defaultFrontmatter };

  for (const line of yamlBlock.split("\n")) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    const rawVal = line.slice(colonIdx + 1).trim();

    if (key === "title") {
      frontmatter.title = rawVal.replace(/^["']|["']$/g, "").trim() || frontmatter.title;
    } else if (key === "category") {
      frontmatter.category = rawVal.replace(/^["']|["']$/g, "").trim().toLowerCase() || frontmatter.category;
    } else if (key === "summary") {
      frontmatter.summary = rawVal.replace(/^["']|["']$/g, "").trim();
    } else if (key === "tags") {
      const bracketMatch = rawVal.match(/^\[(.*)\]$/);
      if (bracketMatch) {
        frontmatter.tags = bracketMatch[1]
          .split(",")
          .map((t) => t.replace(/^[\s"']+|[\s"']+$/g, "").toLowerCase())
          .filter(Boolean);
      }
    }
  }

  return { frontmatter, body };
}

/**
 * Splits a long text block into overlapping chunks at paragraph or sentence boundaries.
 */
function splitTextWithOverlap(text: string, maxChars: number, overlapChars: number): string[] {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) return [cleaned];

  const paragraphs = cleaned.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = "";

  for (const para of paragraphs) {
    const candidate = current ? `${current}\n\n${para}` : para;
    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }

    if (current) {
      chunks.push(current.trim());
      // Carry overlap from the tail of `current`
      const tail = current.slice(Math.max(0, current.length - overlapChars)).trim();
      const firstNewline = tail.indexOf("\n");
      const cleanTail = firstNewline !== -1 ? tail.slice(firstNewline + 1).trim() : tail;
      current = cleanTail ? `${cleanTail}\n\n${para}` : para;
    } else {
      current = para;
    }

    // If a single paragraph is still longer than maxChars, split by lines/sentences
    while (current.length > maxChars) {
      let splitAt = current.lastIndexOf("\n", maxChars);
      if (splitAt < maxChars * 0.4) {
        splitAt = current.lastIndexOf(". ", maxChars);
        if (splitAt !== -1) splitAt += 1;
      }
      if (splitAt < maxChars * 0.4) {
        splitAt = maxChars;
      }
      chunks.push(current.slice(0, splitAt).trim());
      const overlapStart = Math.max(0, splitAt - overlapChars);
      current = current.slice(overlapStart).trim();
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks;
}

/**
 * Splits a Markdown document body into logical sections by `## ` headings,
 * then splits any oversized section with overlap while preserving document + section context.
 */
export function chunkMarkdownDocument(
  sourceFile: string,
  rawMarkdown: string,
  options: ChunkingOptions = {},
): KnowledgeChunk[] {
  const maxChunkChars = options.maxChunkChars ?? DEFAULT_MAX_CHUNK_CHARS;
  const overlapChars = options.overlapChars ?? DEFAULT_OVERLAP_CHARS;
  const { frontmatter, body } = parseMarkdownFrontmatter(rawMarkdown, sourceFile);

  // Remove top-level `# Heading` if present so we don't duplicate the document title
  const lines = body.split("\n");
  let docHeading = frontmatter.title;
  const contentLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith("# ") && docHeading === frontmatter.title) {
      docHeading = line.replace(/^#\s+/, "").trim() || frontmatter.title;
      continue;
    }
    contentLines.push(line);
  }

  // Group by `## ` section headings
  interface RawSection {
    sectionTitle: string;
    content: string;
  }
  const sections: RawSection[] = [];
  let currentSectionTitle = "Overview";
  let currentBuffer: string[] = [];

  for (const line of contentLines) {
    if (line.startsWith("## ")) {
      const textSoFar = currentBuffer.join("\n").trim();
      if (textSoFar) {
        sections.push({ sectionTitle: currentSectionTitle, content: textSoFar });
      }
      currentSectionTitle = line.replace(/^##\s+/, "").trim();
      currentBuffer = [];
    } else {
      currentBuffer.push(line);
    }
  }

  const trailing = currentBuffer.join("\n").trim();
  if (trailing) {
    sections.push({ sectionTitle: currentSectionTitle, content: trailing });
  }

  // Build sub-chunks per section
  const preliminary: Array<{ section: string; text: string }> = [];
  for (const sec of sections) {
    const subChunks = splitTextWithOverlap(sec.content, maxChunkChars, overlapChars);
    subChunks.forEach((sub, idx) => {
      const partSuffix = subChunks.length > 1 ? ` (Part ${idx + 1}/${subChunks.length})` : "";
      const sectionLabel = `${sec.sectionTitle}${partSuffix}`;
      const enrichedText = `${docHeading} — ${sectionLabel}\n${sub}`;
      preliminary.push({
        section: sectionLabel,
        text: enrichedText,
      });
    });
  }

  const totalChunks = preliminary.length;

  return preliminary.map((item, chunkIndex) => {
    const uniqueKey = `${sourceFile}::${chunkIndex}::${item.section}`;
    const id = deterministicUuid(uniqueKey);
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
      totalChunks,
      contentHash,
      text: item.text,
    };
  });
}

/**
 * Reads all `.md` files from `public/knowledge/` and returns processed, metadata-rich chunks.
 */
export async function loadAllKnowledgeChunks(options: ChunkingOptions = {}): Promise<{
  files: string[];
  chunks: KnowledgeChunk[];
}> {
  const dir = options.knowledgeDir ?? path.join(process.cwd(), "public", "knowledge");
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const mdFiles = entries
    .filter((e) => e.isFile() && e.name.toLowerCase().endsWith(".md") && !e.name.toLowerCase().startsWith("readme"))
    .map((e) => e.name)
    .sort();

  const allChunks: KnowledgeChunk[] = [];

  for (const fileName of mdFiles) {
    const fullPath = path.join(dir, fileName);
    const raw = await fs.readFile(fullPath, "utf-8");
    const fileChunks = chunkMarkdownDocument(fileName, raw, options);
    allChunks.push(...fileChunks);
  }

  return {
    files: mdFiles,
    chunks: allChunks,
  };
}

