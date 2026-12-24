import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "DETA AI (Daniyal's Bot) — AI Assistant",
  description:
    "Chat with DETA AI (Muhammad Daniyal AI / Daniyal's Bot), the RAG-powered AI portfolio assistant built by Muhammad Daniyal, AI Engineer in Lahore, Pakistan.",
  keywords: [
    "DETA AI",
    "Deta Intelligence",
    "Muhammad Daniyal AI",
    "Daniyal's Bot",
    "Daniyal AI Assistant",
    "aurabydaniyal AI",
    "Muhammad Daniyal Chatbot",
    "AI Engineer Lahore",
    "RAG Portfolio Assistant",
  ],
  alternates: {
    canonical: "/chat",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "DETA AI — Muhammad Daniyal AI & Daniyal's Bot",
    description:
      "Ask DETA AI (Muhammad Daniyal AI / Daniyal's Bot) about Muhammad Daniyal's AI projects, computer vision work, Rust APIs, certifications, and contact info.",
    url: `${siteUrl}/chat`,
    siteName: "Muhammad Daniyal — AI Engineer Portfolio",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "DETA AI — Muhammad Daniyal AI Assistant",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DETA AI — Muhammad Daniyal AI & Daniyal's Bot",
    description:
      "Interactive RAG-powered AI assistant built by Muhammad Daniyal, AI Engineer in Lahore, Pakistan.",
    images: ["/opengraph-image"],
  },
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return children;
}
