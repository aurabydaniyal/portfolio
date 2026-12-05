---
title: "Muhammad Daniyal — Portfolio Projects"
category: "projects"
tags: ["projects", "sightspoke", "dnova", "wireguard", "sqlite", "android", "vision lens", "yolov26", "pytorch", "lora", "email otp", "resumind ai", "sign language reader", "offline pdf rag", "infinitysign", "hand vfx", "ca audit system", "portfolio"]
summary: "Complete details of Muhammad Daniyal's built and concept AI, Android, and full-stack projects, including SightSpoke, DNOVA, Vision Lens, Resumind AI, Offline PDF RAG Chatbot, AI Sign Language Reader, InfinitySign, and CA Audit System."
---

# Portfolio Projects by Muhammad Daniyal

Every project in Muhammad Daniyal's portfolio carries an honest status label (`Built`, `In-Process`, or `Concept`) so visitors know exactly what is implemented versus what is currently in progress or proposed.

## 1. SightSpoke — AI-Powered Psychological Survey Platform
- **Category:** AI Applications · Generative AI · Full-Stack Engineering
- **Status:** Built (Open source on GitHub: `https://github.com/aurabydaniyal/sightspoke`)
- **Overview:** SightSpoke is an enterprise-grade AI-powered psychological survey platform that analyzes human behavior through visual decision-making. It captures user choices, decision-making time (latency), behavioral consistency, and psychological patterns to generate AI-powered insights.
- **Key Features:**
  - AI-powered psychological survey and quiz generation from a topic and description.
  - AI image generation using Hugging Face `FLUX.1-schnell` (with Pexels API for optional fallback images).
  - 3–6 survey pages with two different visual scenarios per page.
  - Psychological context and analysis for generated images.
  - AI-powered participant response analysis using Groq (`Llama 3.3 70B`), evaluating choices, decision latency, and consistency.
  - Professional reports with executive summaries, key findings, behavioral patterns, and recommendations.
  - Individual participant reports and combined conversation/chat analysis.
  - Admin dashboard for quiz, image, token, and participant management.
  - JSON, CSV, and PDF report exports.
  - Anonymous participant experience with expiring links and JWT + SHA256-based admin authentication.
  - Responsive glassmorphism UI with dark mode, animations, and 3D interactive cards.
- **Technology Stack:**
  - **Frontend:** React 18, Tailwind CSS, Framer Motion
  - **Backend:** FastAPI, Python, SQLAlchemy, Pydantic
  - **Database:** PostgreSQL 17
  - **AI / LLM:** Groq (Llama 3.3 70B)
  - **Image Generation:** Hugging Face (`FLUX.1-schnell`)
  - **Authentication:** JWT and SHA256
  - **Additional:** Pexels API for optional fallback images
  - **Repository:** `https://github.com/aurabydaniyal/sightspoke`

## 2. DNOVA — Offline & Online Android Chatting App
- **Category:** Android · Local-Mesh Networking · Encrypted Messaging · Full-Stack
- **Badge:** GitHub Release · Offline & Online
- **Status:** Built (Available to download on GitHub Releases)
- **Overview:** DNOVA is an Android chatting application built in Android Studio using Java, XML, and SQLite. It enables text messaging, voice notes, voice calling, and sharing pictures or any files seamlessly both over the internet and without internet when users are connected to the same Wi-Fi router.
- **Key Features:**
  - Available as a packaged Android release to download directly from GitHub Releases.
  - Supports text messaging, voice messages, voice calling, and sharing images or any file formats.
  - Dual-mode networking: works over the internet or completely offline over a local router / LAN connection.
  - Nearby device tracking paired with a preinstalled WireGuard VPN tunnel for encrypted communication.
  - Local message and media storage backed by SQLite, built with Java and XML in Android Studio.
  - Registered unique username and unique identifier per user supplied by a deployed backend username provider.
- **Technologies:** Java, XML, Android Studio, SQLite, WireGuard VPN, Nearby Device Tracking, Backend Username Provider, GitHub Releases.

## 3. Vision Lens — Real-Time Visual Translator
- **Category:** AI Application · Computer Vision · Multimodal
- **Status:** Built (Live at https://vision-lens-v1.vercel.app)
- **Overview:** Vision Lens is a mobile-first, AI-powered live-camera translation application designed to help users understand foreign-language signs, billboards, menus, ads, and documents in real time rather than capturing one static image at a time.
- **Key Features & Design:**
  - Live camera text recognition (OCR) and automatic source-language detection where supported by the OCR/translation pipeline.
  - Translated text overlaid directly near the original text in real time.
  - Object selection and detection powered by YOLOv26 and PyTorch with LoRA fine-tuning.
  - Secure Email OTP authentication for verified user sign-in and session protection.
  - Spoken translation output (text-to-speech) when speech mode is enabled.
  - AI assistant ("Lensy") combining OCR results, detected object context, and an LLM to answer user questions about what the camera sees.
  - Future V2 research direction: MCP-based access to external information for difficult translation or recognition cases.
- **Technologies:** Python, FastAPI, React, PyTorch, YOLOv26, LoRA, OCR, Email OTP, LLM / RAG, PostgreSQL + pgvector.
- **Live Demo:** https://vision-lens-v1.vercel.app

## 4. Resumind AI — AI-Powered Resume Analyzer & Builder
- **Category:** MERN Stack · AI Applications · LLM Integration · REST API Development · Full-Stack Engineering
- **Status:** Built (App also available to download on GitHub)
- **Overview:** Resumind AI is a full-stack, AI-powered web application that helps job seekers build professional resumes, analyze resume content, and improve job applications with structured, personalized AI feedback.
- **Key Features:**
  - **App Available on GitHub:** Also available to download directly from GitHub.
  - AI resume analysis providing structured rubric feedback and a transparent score.
  - Actionable recommendations for clarity, relevance, skills alignment, and impact.
  - Customizable resume templates for creating and editing professional resumes directly in the browser.
  - Downloadable, professional PDF resume export.
  - Secure user accounts with user-specific saved resumes and analysis history.
  - Shared REST API backend architecture designed to support both the web app and a future mobile client.
- **Technologies:** React.js, Vite, Tailwind CSS, GSAP, Three.js, Node.js, Express.js, REST APIs, MongoDB Atlas, Mongoose, Groq API, LLMs, Vercel.

## 5. Offline Multi-PDF RAG Chatbot
- **Category:** RAG · Local LLMs · Document Q&A
- **Badge:** Offline · Local-first
- **Status:** Built (Built by Muhammad Daniyal; runs locally without a public cloud demo link).
- **Overview:** An offline document question-answering application that allows users to ingest and chat with multiple PDF documents and retrieve context-grounded answers using a completely local Retrieval-Augmented Generation (RAG) workflow.
- **Key Features:**
  - Runs locally on a personal computer: the core Q&A workflow requires no paid or cloud LLM API.
  - Uses local open-weight language models served through Ollama.
  - Supports multi-PDF ingestion, text extraction, and document chunking.
  - Performs semantic vector retrieval using a local ChromaDB vector store.
  - Generates context-grounded answers based on retrieved PDF passages.
- **Technologies:** Python, LangChain, Ollama, ChromaDB, RAG.
- **Caveat:** Internet access is only needed initially to install software dependencies and download the local models.

## 6. AI Sign Language Reader
- **Category:** Computer Vision · Accessibility · Speech/Text
- **Status:** Built
- **Overview:** A camera-based computer-vision accessibility application that recognizes supported hand gestures and maps them to text and spoken audio.
- **Key Features:**
  - Uses MediaPipe 21-point hand landmarks to detect and track hand posture in real time.
  - Built around a dataset of 350+ phrases and support for 30+ sign-language gestures.
  - Supports gesture-to-text conversion, text-to-speech audio output, and speech/text interaction.
  - Includes a Python Flask backend with MySQL storage for session history and analytics.
  - Implements backend routes for gesture prediction, text-to-gesture lookup, user history, and usage statistics (with 93.2% reported recognition accuracy on internal tests; formal evaluation methodology and test set documentation noted as a caveat on the portfolio).
- **Technologies:** Python, Flask, MediaPipe, OpenCV, MySQL, Web Speech API, pyttsx3.

## 7. InfinitySign — Neon Hand VFX (Hand VFX)
- **Category:** Computer Vision · Real-time Graphics · Hand Tracking
- **Status:** Built
- **Overview:** An interactive, real-time computer-vision visual effects experience that tracks the user's hands via webcam and wraps detected hands in cinematic neon aura and power-hand graphics.
- **Key Features:**
  - Real-time hand landmark tracking in the browser using MediaPipe.
  - Two distinct neon visual effects modes for a single detected hand centered on an infinity-sign neon aura concept.
  - Dual-hand interaction: detects when both hands are visible and connects them with dynamic laser-beam-style visual effects.
- **Technologies:** JavaScript, MediaPipe, Hand tracking, Real-time graphics.

## 8. CA Management & Audit System
- **Category:** AI Agents · RAG · Workflow Automation
- **Status:** Concept (Exploratory / Proposed system — not a completed product).
- **Overview:** A local-first, AI-assisted chartered accountancy (CA) and audit workflow concept designed to organize audit evidence and documentation while keeping a human auditor approving every sensitive decision.
- **Planned / Conceptual Features:**
  - Semantic retrieval of relevant audit Standard Operating Procedures (SOPs) and reference material.
  - Assistance with checking Provided-by-Client (PBC) evidence completeness.
  - Explaining ledger entries with supporting document context.
  - Flagging potential anomalies for human review and linking summaries back to source documents.
- **Planned Technologies:** n8n, LLMs, Model Context Protocol (MCP), PostgreSQL + pgvector, Python / FastAPI.
- **Honest Caveat:** This is a system architecture concept only; no autonomous audit authority or compliance certification is claimed.

## 9. AI Portfolio Website & Qdrant RAG Assistant (This Website)
- **Category:** Full-Stack AI Web Application · RAG · Next.js
- **Status:** Built
- **Overview:** Muhammad Daniyal's interactive portfolio website featuring a custom Qdrant-powered RAG AI assistant ("Daniyal's Bot") that retrieves verified portfolio knowledge chunks via 384-dimensional vector embeddings (`sentence-transformers/all-MiniLM-L6-v2`) and generates grounded answers using Groq LLMs.
- **Technologies:** Next.js (App Router), React, TypeScript, Tailwind CSS, Qdrant Cloud Vector Database, Groq API, Three.js / WebGL shaders, GSAP, Motion.

