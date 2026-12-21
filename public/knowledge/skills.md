---
title: "Muhammad Daniyal — Technical Skills & Technology Stack"
category: "skills"
tags: ["skills", "tech stack", "languages", "rust", "blockchain", "ai", "llm", "rag", "computer vision", "backend", "frontend", "databases", "vector db", "mobile", "tools"]
summary: "Complete breakdown of Muhammad Daniyal's technical skills, primary focus areas, tools, databases, and theoretical foundations."
---

# Technical Skills & Technology Stack

Muhammad Daniyal's skills are organized by domain with a clear, honest distinction between primary hands-on focus areas, additional tools used in projects, and theoretical foundations currently being studied.

## Programming Languages
- **Primary & Applied:** Python, JavaScript, TypeScript, SQL, HTML5, CSS3, Rust.
- **Additional / Mobile & Academic Languages:** C++, PHP, Java, Kotlin, Dart (with Flutter).

## AI Engineering, LLMs & RAG
Turning language-model capabilities into user-facing workflows, with retrieval grounding answers in real documents.
- **Primary Focus:**
  - Large Language Model (LLM) integration and applications (Groq Llama 3.3 70B / GPT-OSS, Hugging Face, local Ollama models)
  - Retrieval-Augmented Generation (RAG) (retrieving relevant context before generating answers)
  - Embeddings & semantic search (representing text as vectors for similarity retrieval)
  - Prompt Engineering (designing system instructions, psychological/resume scoring rubrics, and context-grounded prompts)
  - AI APIs, conversational AI, and document Q&A
  - AI image generation using Hugging Face (`FLUX.1-schnell`)
- **Also Used:**
  - LangChain (LLM and RAG workflow framework)
  - Ollama (running local open-weight LLMs offline)
  - Hugging Face (AI/LLM ecosystem, `FLUX.1-schnell` image generation, and `sentence-transformers/all-MiniLM-L6-v2` embeddings)
- **Foundations & Exploring:**
  - LangGraph (graph-based agent orchestration)
  - LangSmith (tracing and evaluation)
  - Multi-agent concepts, tool/function calling, and Model Context Protocol (MCP)

## Computer Vision
Working with pretrained models and libraries to read and understand camera input.
- **Primary Focus:**
  - Optical Character Recognition (OCR) — extracting text from images and live camera frames
  - YOLO / YOLOv26 — object detection and selection workflows
  - PyTorch & LoRA — fine-tuning and running VisionLens object workflows alongside pretrained vision stacks
  - OpenCV — image and video capture, frame handling, and preprocessing
  - MediaPipe — 21-point hand-landmark perception and real-time hand tracking pipelines
- **Also Used:**
  - Image Segmentation (pixel-level region & mask extraction)
  - Image Classification (visual category prediction workflows)
  - CNN (Convolutional Neural Networks for vision tasks)
  - Image preprocessing (preparing frames for inference)
  - Translation overlays (rendering recognized and translated text in visual context)
  - Bounding boxes, crops, and multimodal concepts
- **Important Honesty Note on Computer Vision:** All computer-vision work uses pretrained models, libraries, and APIs. Custom training of deep vision models from scratch is not claimed.

## Backend & API Development
Python-first and JavaScript backend services that connect interfaces to AI models and databases.
- **Primary Focus:**
  - Python (backend and AI engineering)
  - FastAPI (validated, documented asynchronous Python APIs)
  - REST APIs (resource design, HTTP methods, status codes, validation)
- **Also Used:**
  - SQLAlchemy (Python ORM and relational database modeling, used in SightSpoke with PostgreSQL 17)
  - Pydantic (typed schemas and request/response validation)
  - JWT Authentication & SHA256 security (token-based admin authentication and expiring anonymous session links)
  - Flask (lightweight Python web framework used in AI Sign Language Reader)
  - Node.js & Express.js (JavaScript backend runtime and REST API framework used in Resumind AI)
  - Next.js Route Handlers (server-side API routes for RAG and LLM integration)
- **Also Explored:** File uploads, logging and configuration, background tasks.

## Rust Programming & Blockchain (New Skill)
- **Rust (Applied):** Muhammad Daniyal knows the Rust programming language and can build backend APIs with it, using Rust's ownership model, strong type system, memory safety and safe concurrency for fast, reliable services.
- **Backend APIs in Rust:** Designing and building backend REST API services in Rust.
- **Currently Exploring — Blockchain Development:** Actively exploring blockchain development with Rust, including smart contracts and decentralized systems. This is an exploration area, not claimed as production expertise.

## Frontend & Web Development
Responsive, accessible, modern web interfaces for AI-powered products.
- **Primary Focus:**
  - React.js / React 18 (component-driven UI development)
  - Next.js (App Router, routing, server and client rendering)
  - JavaScript & TypeScript (typed interactive application logic)
  - Tailwind CSS (utility-first styling)
  - Three.js (interactive 3D graphics & WebGL scenes)
  - HTML5 / CSS3 (semantic, responsive, mobile-first layouts)
- **Also Used & Explored:**
  - Framer Motion / Motion, GSAP, Vite, Bootstrap, shadcn/ui.

## Databases & Vector Storage
Grouped by role across relational, document, and vector retrieval systems.
- **Relational Databases (Primary):** PostgreSQL (including PostgreSQL 17 with SQLAlchemy), MySQL, SQL (queries, joins, aggregation), SQLite.
- **Document Databases & BaaS (Also Used / Explored):** MongoDB, MongoDB Atlas, Mongoose, Supabase, Firebase, Redis.
- **Vector Databases & Semantic Retrieval:**
  - **Qdrant / Qdrant Cloud:** Cloud vector database used for portfolio RAG semantic search with 384-dimensional embeddings (`sentence-transformers/all-MiniLM-L6-v2`) and Cosine similarity.
  - **ChromaDB:** Local vector storage used in the Offline Multi-PDF RAG Chatbot.
  - **pgvector:** Vector similarity search inside PostgreSQL.

## Mobile Development & Local Networking
- **Android Studio (Java + XML & Kotlin):** Android app engineering including **DNOVA**, using SQLite storage, nearby device tracking, and a preinstalled WireGuard VPN tunnel for both internet and local router offline messaging.
- **React Native (Intermediate):** Cross-platform mobile app development with React.
- **Flutter (Intermediate):** Cross-platform mobile app development with Dart.

## Automation, DevOps & Developer Tools
- **Primary Tools:** Git & GitHub (version control and collaboration), VS Code.
- **Also Used & Explored:**
  - n8n (visual workflow automation)
  - Antigravity (agentic AI engineering IDE)
  - Google ADK (Agent Development Kit for multi-agent workflows)
  - Webhooks & event-driven API integrations, Pexels API
  - Model Context Protocol (MCP)
  - Docker, CI/CD, Postman, Vercel, Netlify, Render.
- **Note:** No deep enterprise DevOps or cloud infrastructure administration expertise is claimed.

## Theoretical Foundations (Currently Studying)
The following areas represent theoretical understanding and academic/self-study foundations that support Daniyal's applied AI engineering work, and are **not** advertised as hands-on custom model-training expertise:
- Machine Learning concepts (supervised and unsupervised learning)
- Deep Learning concepts and neural-network fundamentals
- Training vs. inference workflows
- Model evaluation concepts and metrics

