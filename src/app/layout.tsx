import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const display = Space_Grotesk({ variable: "--font-display", subsets: ["latin"] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aurabydaniyal.vercel.app";

const description =
  "Muhammad Daniyal (aurabydaniyal) is an AI Engineer based in Lahore, Pakistan building practical AI applications with Large Language Models (LLMs), Retrieval-Augmented Generation (RAG), Computer Vision (YOLO, OpenCV, MediaPipe, OCR), Python, FastAPI, React, and Next.js.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Muhammad Daniyal | AI Engineer — Computer Vision, LLMs & RAG",
    template: "%s | Muhammad Daniyal",
  },
  description,
  applicationName: "Muhammad Daniyal Portfolio",
  authors: [
    { name: "Muhammad Daniyal", url: "https://github.com/aurabydaniyal" },
    { name: "Muhammad Daniyal", url: "https://www.linkedin.com/in/aurabydaniyal/" },
  ],
  creator: "Muhammad Daniyal",
  publisher: "Muhammad Daniyal",
  keywords: [
    "Muhammad Daniyal",
    "Daniyal AI Engineer",
    "aurabydaniyal",
    "AI Engineer Pakistan",
    "AI Engineer Lahore",
    "Computer Vision Engineer",
    "LLM Engineer",
    "RAG Developer",
    "LangChain Developer",
    "Python FastAPI Developer",
    "Next.js AI Portfolio",
    "Vision Lens",
    "Resumind AI",
    "Superior University Computer Science",
  ],
  alternates: {
    canonical: "/",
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
  icons: {
    icon: [{ url: "/agent-sphere-v4.png", type: "image/png" }],
    shortcut: ["/agent-sphere-v4.png"],
    apple: [{ url: "/agent-sphere-v4.png", type: "image/png" }],
  },
  openGraph: {
    title: "Muhammad Daniyal | AI Engineer — Computer Vision, LLMs & RAG",
    description,
    url: siteUrl,
    siteName: "Muhammad Daniyal — AI Engineer Portfolio",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/agent-sphere-v4.png",
        width: 512,
        height: 512,
        alt: "Muhammad Daniyal — AI Engineer Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Muhammad Daniyal | AI Engineer — Computer Vision, LLMs & RAG",
    description,
    images: ["/agent-sphere-v4.png"],
  },
};

export const viewport: Viewport = { themeColor: "#050505" };

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Muhammad Daniyal",
      alternateName: "aurabydaniyal",
      jobTitle: "AI Engineer | Computer Vision & AI Applications",
      url: siteUrl,
      email: "mailto:aurabydaniyal@gmail.com",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lahore",
        addressCountry: "PK",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Superior University",
      },
      sameAs: [
        "https://github.com/aurabydaniyal",
        "https://www.linkedin.com/in/aurabydaniyal/",
      ],
      knowsAbout: [
        "Artificial Intelligence",
        "Large Language Models (LLMs)",
        "Retrieval-Augmented Generation (RAG)",
        "Computer Vision",
        "YOLOv26",
        "OpenCV",
        "MediaPipe",
        "OCR",
        "LangChain",
        "Python",
        "FastAPI",
        "React.js",
        "Next.js",
        "TypeScript",
        "Rust",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Muhammad Daniyal | AI Engineer Portfolio",
      description,
      publisher: { "@id": `${siteUrl}/#person` },
    },
  ],
};

/**
 * Runs before first paint so the saved theme is applied with no flash. Dark is the default;
 * the animated theme toggler stores "light" | "dark" under the `theme` key.
 */
const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=document.documentElement;if(t==="light"){d.classList.remove("dark")}else{d.classList.add("dark")}if(location.pathname==="/"&&!location.hash){if("scrollRestoration" in history)history.scrollRestoration="manual";window.scrollTo(0,0);d.scrollTop=0}if(location.pathname==="/"&&sessionStorage.getItem("portfolio_launched")!=="1")d.dataset.intro="active"}catch(e){document.documentElement.classList.add("dark")}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${jetbrains.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
