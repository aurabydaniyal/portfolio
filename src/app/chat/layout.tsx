import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DETA AI — Portfolio Assistant",
  description:
    "Ask DETA AI about Muhammad Daniyal's AI engineering projects, computer vision work, LLM/RAG systems, Rust backend APIs, certifications, and contact info.",
  alternates: {
    canonical: "/chat",
  },
  openGraph: {
    title: "DETA AI — Muhammad Daniyal's AI Portfolio Assistant",
    description:
      "Interactive RAG-powered AI companion for exploring Muhammad Daniyal's projects, skills, certifications, and background.",
    url: "/chat",
    type: "website",
  },
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return children;
}
