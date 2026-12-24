# Muhammad Daniyal — AI Engineer Portfolio & Qdrant RAG Assistant

A modern, high-performance personal portfolio and **Qdrant-powered Retrieval-Augmented Generation (RAG) AI assistant** built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Qdrant Cloud**, and **Groq LLMs**.

Designed to showcase AI engineering, Retrieval-Augmented Generation (RAG), computer vision, and full-stack software development through interactive WebGL/Three.js visuals and a live context-grounded AI portfolio chatbot (**Daniyal's Bot**).

---

## ⚡ Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Turbopack, Route Handlers)
- **UI Library:** [React 19](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
- **Styling & Design:** [Tailwind CSS v4](https://tailwindcss.com/) + Custom **iOS Liquid Glass** UI System (`liquid-glass-react`)
- **Vector Database (RAG):** [Qdrant Cloud](https://qdrant.tech/) (`@qdrant/js-client-rest`)
- **Embedding Model:** `sentence-transformers/all-MiniLM-L6-v2` (384 dimensions, Cosine similarity via Qdrant Cloud Inference)
- **LLM Provider:** [Groq API](https://groq.com/) (`openai/gpt-oss-120b` primary with automatic fallback to `openai/gpt-oss-20b` and `llama-3.3-70b-versatile`)
- **3D & Animations:** [Three.js](https://threejs.org/), [OGL](https://github.com/oframe/ogl) (WebGL Shaders), [GSAP](https://gsap.com/), and [Motion](https://motion.dev/)
- **Icons:** [Lucide React](https://lucide.dev/), [Tabler Icons](https://tabler.io/icons), [Hugeicons](https://hugeicons.com/), & [Simple Icons](https://simpleicons.org/)

---

## ✨ Key Features

### 1. Portfolio UI & Interactive Experience
- **Cinematic Intro Gate:** Interactive `Hyperspeed` shader highway, scroll-expanding viewport (`ScrollExpand`), orbiting technology pills (`OrbitSkills`), `MultiStepLoader` paired with synchronized `CountUp` progress (`0`–`100`), and smooth Lenis momentum scrolling (`SmoothScroll`).
- **3D Monochrome Skills Marquee & Tech Loop:** Four tilted 3D vertical columns showcasing 26 monochrome engineering/AI logos above About, plus a clean bottom `LogoLoop` marquee before the footer.
- **Expandable Certifications Showcase:** Numbered vertical credential cards (`1`–`6`) for **Google Cloud** (*Introduction to Generative AI*), **Anthropic** (*Claude 101*, *Introduction to Agent Skills*, *Model Context Protocol*, *AI Fluency*), and **Sololearn** (*Introduction to SQL*), opening into responsive mobile-friendly preview modals.
- **iOS Liquid Glass System:** Consistent translucent glassmorphism across cards, navigation, buttons, and chat surfaces with light/dark theme support.
- **Full-Read ScrollStack Cards:** Project and Engineering cards smoothly pin and stack on scroll (`ScrollStack`) only after the full height of taller cards has been read, adapting automatically to single-column mobile screens.
- **Featured Projects Showcase:** Includes **SightSpoke** (AI-Powered Psychological Survey Platform with FLUX.1-schnell & Groq Llama 3.3 70B), **DNOVA** (Offline & Online Android Chat App in Java, XML, SQLite, Nearby Device Tracking & WireGuard VPN via GitHub Releases), **Vision Lens** (Built with YOLOv26, PyTorch, LoRA, OCR & Email OTP at `vision-lens-v1.vercel.app`), **Resumind AI** (with app downloadable on GitHub), **Offline Multi-PDF RAG Chatbot**, **AI Sign Language Reader**, **InfinitySign — Neon Hand VFX**, and **CA Management & Audit System**.
- **Mobile-First Polish:** Seamless bottom-edge viewport feathering (`GradualBlur`) and native-style mobile virtual keyboard handling (`window.visualViewport` sync) that keeps the **DETA AI** header and input bar locked cleanly above the mobile keyboard.
- **SEO & Structured Data:** Complete Open Graph, Twitter Card, `robots.txt`, `sitemap.xml`, and Schema.org `Person` + `WebSite` JSON-LD metadata.

### 2. "DETA AI" — Qdrant-Powered RAG Chatbot
- **Floating Launcher & WebGL Transition:** Bottom-right floating bot launcher with WebGL smoke trail transition into a full-screen Gemini-inspired chat interface (`AeroShards` background + `ThoughtLine` reasoning animation).
- **Instant In-Place Navigation:** Opening and closing the chatbot preserves the exact scroll position and state of the main portfolio without re-rendering or re-running the landing intro.
- **True RAG Architecture:** Instead of hardcoding a massive profile inside the system prompt, the chatbot uses a short behavioral system prompt and dynamically retrieves the **top 3 most relevant knowledge chunks** from **Qdrant Cloud** on every user message.

---

## 🧠 How the Qdrant RAG Pipeline Works

```text
Visitor Question
   │
   ▼
POST /api/chat (Input Sanitization + Per-IP Rate Limit Check)
   │
   ▼
Qdrant Vector Search (`sentence-transformers/all-MiniLM-L6-v2`, 384d, Cosine)
   │  ├── Queries collection `daniyal-portfolio-ai`
   │  └── Filters by similarity threshold (`RAG_SCORE_THRESHOLD = 0.22`)
   ▼
Top 3 Relevant Chunks Retrieved (`RAG_TOP_K = 3`)
   │  └── Formatted with source file, category, section heading, and similarity score
   ▼
Groq Chat Completion (`CHATBOT_SYSTEM_PROMPT` + Retrieved Context Message + History)
   │
   ▼
Grounded Answer Returned to Chatbot UI
```

1. **Short System Prompt (`src/lib/chatbot-prompt.ts`):** Contains only permanent identity rules, grounding instructions, refusal behavior for unrelated topics, and formatting guidelines.
2. **Knowledge Chunking (`src/lib/knowledge.ts`):** Reads Markdown files from `public/knowledge/`, parses YAML frontmatter (`title`, `category`, `tags`, `summary`), and splits documents by `##` section headings (`900` max characters per chunk with `140` characters overlap). Every chunk carries its document title and section heading so it remains self-contained.
3. **Deterministic IDs & Deduplication:** Each chunk receives a deterministic UUID v5 ID (`sourceFile + chunkIndex + section`) and a SHA-256 `contentHash`. Re-running synchronization only updates changed chunks and deletes removed sections—never duplicating records.
4. **Embeddings & Storage (`src/lib/qdrant.ts`):** Uses **Qdrant Cloud Inference** with `sentence-transformers/all-MiniLM-L6-v2` (`384` dimensions, `Cosine` distance), plus an automatic 384-dimensional Cosine vector fallback if Qdrant Cloud is temporarily unreachable.

---

## 📚 Knowledge Base Structure (`public/knowledge/`)

All portfolio facts used by the chatbot live in `public/knowledge/*.md` as the single source of truth:

| File | Description |
| :--- | :--- |
| `public/knowledge/profile.md` | Personal introduction, professional identity, summary, focus areas, and public contact links. |
| `public/knowledge/skills.md` | Programming languages, AI/LLM/RAG stack, Computer Vision, Backend, Frontend, Databases/Vector DBs, Mobile, tools, theoretical ML/DL foundations, Rust (backend APIs), and Blockchain development (exploring). |
| `public/knowledge/projects.md` | Complete details, features, tech stacks, repositories, and honest status labels (`Built`, `Concept`) for all projects including **SightSpoke**, **DNOVA**, **Vision Lens** (`YOLOv26`, `PyTorch`, `LoRA`, `Email OTP`), and **Resumind AI**. |
| `public/knowledge/education.md` | BS Computer Science at Superior University, Lahore (Expected 2028) and practical learning approach. |
| `public/knowledge/experience.md` | AI Engineering Internship at XBOT Labs (Lahore) and hands-on engineering experience. |
| `public/knowledge/certifications.md` | Verified certifications from Google Cloud (*Introduction to Generative AI*), Anthropic (*Claude 101*, *Introduction to Agent Skills*, *Model Context Protocol*, *AI Fluency*), and Sololearn (*Introduction to SQL*), plus continuous technical exploration. |
| `public/knowledge/career-goals.md` | Target roles, career focus, and 5 core software/AI engineering principles. |

---

## 🔄 How to Add or Update Knowledge in Markdown & Sync to Qdrant

Whenever you add a new project, skill, certification, or experience to your portfolio, you do **not** need to edit the chatbot code or system prompt:

### Step 1: Edit or Add a Markdown File
Open any `.md` file inside `public/knowledge/` (for example, `public/knowledge/projects.md` or `public/knowledge/skills.md`), or create a new `.md` file in `public/knowledge/` with YAML frontmatter and `##` section headings:

```markdown
---
title: "Muhammad Daniyal — New Knowledge Topic"
category: "projects"
tags: ["tag1", "tag2"]
summary: "Brief summary of this file."
---

# Document Heading

## Section Name
Write your new project details, skills, or achievements here...
```

### Step 2: Run the Qdrant Synchronization Command
Run the sync command in your terminal to chunk the Markdown files, generate embeddings (`sentence-transformers/all-MiniLM-L6-v2`), and update your Qdrant Cloud collection (`daniyal-portfolio-ai`):

```bash
npm run rag:sync
```

- **What `npm run rag:sync` does:**
  - Scans all `.md` files in `public/knowledge/`.
  - Compares each chunk's SHA-256 `contentHash` against existing points in Qdrant Cloud.
  - Uploads **only new or modified chunks**, skips unchanged chunks, and deletes any stale chunks that were removed from your Markdown files.
- **Force Full Re-Sync (Optional):**
  If you want to force re-embedding and re-uploading every chunk regardless of whether its text changed:
  ```bash
  npm run rag:sync:force
  ```
- **Remote API Sync (Optional):**
  You can also trigger synchronization on a deployed server via an authenticated `POST` request to `/api/knowledge/sync`:
  ```bash
  curl -X POST https://your-domain.vercel.app/api/knowledge/sync \
    -H "Authorization: Bearer YOUR_RAG_SYNC_SECRET_OR_QDRANT_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"force": false}'
  ```

---

## 🛡️ Chatbot Rate Limiting & Security Controls

The chatbot and RAG backend include multi-layered protection to safeguard your Groq and Qdrant Cloud quotas:

1. **Per-IP Sliding-Window Rate Limiter (`src/app/api/chat/route.ts`):**
   - Limits each visitor IP address (`x-forwarded-for`) to **20 requests per 60-second window** (`RATE_MAX_REQUESTS = 20`, `RATE_WINDOW_MS = 60_000`).
   - Requests exceeding the limit receive HTTP `429 Too Many Requests` (`"Too many messages sent in a short time. Please wait a moment and try again."`).
   - Automatically bounds the in-memory IP tracking map to prevent memory exhaustion.
2. **Payload & Input Sanitization:**
   - Rejects request bodies larger than **32 KB** (`MAX_BODY_BYTES = 32_768`) with HTTP `413`.
   - Strips control characters and caps individual messages at **1,500 characters** (`MAX_MESSAGE_CHARS = 1_500`) and conversation history to the last **10 messages**.
3. **Upstream Timeout & Model Failover (`src/lib/groq.ts`):**
   - Enforces a **25-second timeout** (`AbortController`) on Groq LLM requests.
   - Automatically falls back across `openai/gpt-oss-120b` → `openai/gpt-oss-20b` → `llama-3.3-70b-versatile` if a specific model is unavailable.
4. **Protected Knowledge Ingestion (`src/app/api/knowledge/sync/route.ts`):**
   - Public visitors can **never** upload, modify, or delete knowledge in Qdrant.
   - `/api/knowledge/sync` requires a valid Bearer token (`RAG_SYNC_SECRET` or `QDRANT_API_KEY`) verified using constant-time comparison (`crypto.timingSafeEqual`).
5. **Server-Only Secrets & HTTP Security Headers (`next.config.ts`):**
   - `GROQ_API_KEY`, `QDRANT_API_KEY`, and `QDRANT_URL` are strictly server-side (never prefixed with `NEXT_PUBLIC_`) and ignored by Git via `.gitignore`.
   - Configures `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.

---

## 🚀 Getting Started Locally

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/aurabydaniyal/muhammad-daniyal-portfolio.git
cd muhammad-daniyal-portfolio
npm install
```

### 2. Configure Environment Variables (`.env.local`)

Copy `.env.example` to `.env.local` and fill in your credentials:

```env
# Groq API Configuration (Server-Side Only — Never use NEXT_PUBLIC_)
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b

# Qdrant Cloud Vector Database Configuration (Server-Side Only)
QDRANT_URL=https://your-cluster-id.region.aws.cloud.qdrant.io:6333
QDRANT_API_KEY=your_qdrant_api_key_here
QDRANT_COLLECTION=daniyal-portfolio-ai
QDRANT_EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2

# Optional RAG Tuning & Protected Sync Endpoint Token
RAG_TOP_K=3
RAG_SCORE_THRESHOLD=0.22
RAG_SYNC_SECRET=your_optional_sync_secret_here
```

### 3. Synchronize Knowledge Base with Qdrant Cloud

```bash
npm run rag:sync
```

### 4. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛠️ Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server with Turbopack. |
| `npm run build` | Creates an optimized production build. |
| `npm run start` | Starts the production server after building. |
| `npm run lint` | Runs ESLint across the codebase. |
| `npm run rag:sync` | Incrementally chunks `public/knowledge/*.md` and syncs new/changed records to Qdrant Cloud. |
| `npm run rag:sync:force` | Force-rebuilds and re-uploads all knowledge chunks to Qdrant Cloud. |

---

## 📂 Project Structure

```text
├── public/
│   ├── knowledge/                  # Markdown source-of-truth files for Qdrant RAG
│   │   ├── profile.md
│   │   ├── skills.md
│   │   ├── projects.md
│   │   ├── education.md
│   │   ├── experience.md
│   │   ├── certifications.md
│   │   └── career-goals.md
│   ├── bot-logo.png                # Custom AI assistant branding & launcher icon
│   └── Muhammad-Daniyal-Resume.pdf # Downloadable resume PDF
├── scripts/
│   └── sync-knowledge.mjs          # CLI script for `npm run rag:sync`
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/route.ts       # RAG chat endpoint (rate limit + Qdrant top-3 + Groq)
│   │   │   └── knowledge/sync/route.ts # Protected knowledge sync endpoint
│   │   ├── chat/page.tsx           # Dedicated /chat route
│   │   ├── layout.tsx              # Root layout, SEO metadata & JSON-LD structured data
│   │   ├── page.tsx                # Main portfolio page
│   │   ├── robots.ts               # Dynamic robots.txt
│   │   └── sitemap.ts              # Dynamic sitemap.xml
│   ├── components/
│   │   ├── layout/                 # Navbar & Footer
│   │   ├── sections/               # Hero, TechMarquee3D, TechLoop, About, Overview, Skills, ThoughtLine, Projects, LaptopShowcase, Engineering, Certifications, Experience, Invite, Contact
│   │   └── ui/                     # IntroGate, SmoothScroll, FloatingChatbot, ChatbotView, Glass, Tilt, etc.
│   ├── data/                       # Portfolio structured data (projects, skills, experience, site-config)
│   ├── lib/
│   │   ├── chatbot-prompt.ts       # Short behavioral system prompt & context formatter
│   │   ├── groq.ts                 # Groq API client with timeout & model fallback
│   │   ├── knowledge.ts            # Markdown frontmatter parser & overlapping section chunker
│   │   └── qdrant.ts               # Qdrant Cloud client, inference/embeddings & top-K retrieval
│   └── types/                      # TypeScript interfaces
├── .env.example                    # Template for required environment variables
├── next.config.ts                  # Next.js configuration & security headers
└── package.json                    # Dependencies and npm scripts
```

---

## 🌐 Deploying on Vercel

1. Push this repository to GitHub (`.env.local` is automatically excluded by `.gitignore`).
2. Import the repository into [Vercel](https://vercel.com/new).
3. In your Vercel project dashboard, go to **Settings → Environment Variables** and add:
   - `GROQ_API_KEY`
   - `GROQ_MODEL` (`openai/gpt-oss-120b`)
   - `QDRANT_URL`
   - `QDRANT_API_KEY`
   - `QDRANT_COLLECTION` (`daniyal-portfolio-ai`)
   - `QDRANT_EMBEDDING_MODEL` (`sentence-transformers/all-MiniLM-L6-v2`)
4. Click **Deploy**.

---

## 👤 Author

**Muhammad Daniyal**
- **Role:** AI Engineer | Computer Vision & AI Applications
- **Location:** Lahore, Pakistan
- **GitHub:** [@aurabydaniyal](https://github.com/aurabydaniyal)
- **LinkedIn:** [Muhammad Daniyal](https://www.linkedin.com/in/muhammaddaniyal-ai-engineer/)
- **Email:** [aurabydaniyal@gmail.com](mailto:aurabydaniyal@gmail.com)

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
