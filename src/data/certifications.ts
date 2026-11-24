export interface CertificationItem {
  id: string;
  num: number;
  /** Concise single-line title displayed in the vertical list card. */
  title: string;
  /** Complete official credential title shown inside the expanded popup. */
  fullTitle: string;
  /** Subheading rendered directly below the card title (e.g., "by Google Cloud"). */
  issuer: string;
  meta: string;
  src: string;
  summary: string;
  highlights: string[];
}

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: "google-intro-genai",
    num: 1,
    title: "Introduction to Generative AI",
    fullTitle: "Introduction to Generative AI",
    issuer: "by Google Cloud",
    meta: "Google Cloud Completion Badge",
    src: "/certificates/google-intro-generative-ai.png",
    summary:
      "Foundational Google Cloud credential covering how generative AI and foundation models work, how they differ from traditional machine learning, and where LLM workflows deliver real product value.",
    highlights: [
      "Generative AI fundamentals vs. supervised & unsupervised ML",
      "Model types, text/image generation, and prompt-driven interfaces",
      "Practical Google Cloud generative AI concepts and responsible use",
    ],
  },
  {
    id: "anthropic-claude-101",
    num: 2,
    title: "Claude 101",
    fullTitle: "Claude 101",
    issuer: "by Anthropic",
    meta: "Anthropic Certificate of Completion",
    src: "/certificates/anthropic-claude-101.png",
    summary:
      "Core Anthropic training on collaborating effectively with frontier language models — from clean context structuring to iterative reasoning and reliable output review.",
    highlights: [
      "Structured prompt design for clear, grounded model behavior",
      "Reasoning workflows, critique loops, and task decomposition",
      "Practical patterns for everyday engineering and technical problem-solving",
    ],
  },
  {
    id: "anthropic-agent-skills",
    num: 3,
    title: "Introduction to Agent Skills",
    fullTitle: "Introduction to Agent Skills",
    issuer: "by Anthropic",
    meta: "Anthropic Certificate of Completion",
    src: "/certificates/anthropic-agent-skills.png",
    summary:
      "Focused training on authoring modular Agent Skills so coding and workflow agents discover domain instructions cleanly and carry out repeatable multi-step tasks.",
    highlights: [
      "Reusable skill packaging and clean instruction hierarchies",
      "Progressive context loading without bloating agent prompts",
      "Composable workflows for autonomous coding and engineering tooling",
    ],
  },
  {
    id: "anthropic-mcp",
    num: 4,
    title: "Model Context Protocol (MCP)",
    fullTitle: "Introduction to Model Context Protocol",
    issuer: "by Anthropic",
    meta: "Anthropic Certificate of Completion",
    src: "/certificates/anthropic-mcp.png",
    summary:
      "Technical credential covering the Model Context Protocol (MCP) open standard for wiring AI models safely into external APIs, local tools, and structured data sources.",
    highlights: [
      "MCP client-server architecture, tools, resources, and prompts",
      "Typed schemas and safe tool boundaries for production LLM apps",
      "Integrating external services and knowledge stores cleanly",
    ],
  },
  {
    id: "anthropic-ai-fluency",
    num: 5,
    title: "AI Fluency: Capabilities & Limits",
    fullTitle: "AI Fluency: AI Capabilities & Limitations",
    issuer: "by Anthropic",
    meta: "Anthropic Certificate of Completion",
    src: "/certificates/anthropic-ai-fluency.png",
    summary:
      "Practical framework from Anthropic for evaluating where modern AI excels, spotting failure modes and hallucinations early, and designing reliable human-in-the-loop systems.",
    highlights: [
      "Calibrating model confidence vs. human verification",
      "Identifying hallucination patterns, context limits, and edge cases",
      "Designing dependable AI features grounded in real data",
    ],
  },
  {
    id: "sololearn-sql",
    num: 6,
    title: "Introduction to SQL",
    fullTitle: "Introduction to SQL",
    issuer: "by Sololearn",
    meta: "Issued 22 April, 2026 · Certificate CC-ISQCFE4C",
    src: "/certificates/sololearn-intro-sql.jpg",
    summary:
      "Verified relational database certification demonstrating theoretical and hands-on command of SQL querying, filtering, joins, and structured data modeling.",
    highlights: [
      "Writing clean SELECT, JOIN, filtering, and aggregation queries",
      "Relational schema design for web and AI application backends",
      "Verified Sololearn credential ID: CC-ISQCFE4C",
    ],
  },
];
