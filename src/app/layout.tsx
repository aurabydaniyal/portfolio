import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const display = Space_Grotesk({ variable: "--font-display", subsets: ["latin"] });

const siteUrl = getSiteUrl();

const description =
  "Portfolio of Muhammad Daniyal (aurabydaniyal), AI Engineer in Lahore, Pakistan building LLM, RAG, Computer Vision (YOLOv26, PyTorch), Rust & Next.js products.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Muhammad Daniyal | AI Engineer in Lahore, Pakistan — LLMs & CV",
    template: "%s | Muhammad Daniyal",
  },
  description,
  applicationName: "Muhammad Daniyal Portfolio",
  category: "technology",
  authors: [
    { name: "Muhammad Daniyal", url: "https://github.com/aurabydaniyal" },
    { name: "Muhammad Daniyal", url: "https://www.linkedin.com/in/muhammaddaniyal-ai-engineer/" },
  ],
  creator: "Muhammad Daniyal",
  publisher: "Muhammad Daniyal",
  keywords: [
    "Muhammad Daniyal",
    "Muhammad Daniyal AI Engineer",
    "Muhammad Daniyal Portfolio",
    "Muhammad Daniyal Lahore",
    "Muhammad Daniyal Pakistan",
    "Daniyal AI Engineer",
    "aurabydaniyal",
    "AI Engineer in Lahore",
    "AI Engineer Lahore",
    "AI Engineer Pakistan",
    "Best AI Engineer Lahore",
    "Computer Vision Engineer Pakistan",
    "LLM Engineer Pakistan",
    "RAG Developer",
    "LangChain Developer",
    "Python FastAPI Developer",
    "Rust Backend Developer Pakistan",
    "Muhammad Daniyal AI",
    "DETA AI",
    "Daniyal's Bot",
    "Deta Intelligence",
    "SightSpoke",
    "DNOVA Chat App",
    "Vision Lens",
    "Resumind AI",
    "Superior University Computer Science",
  ],
  alternates: {
    canonical: "/",
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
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
    title: "Muhammad Daniyal | AI Engineer in Lahore, Pakistan — LLMs & CV",
    description,
    url: siteUrl,
    siteName: "Muhammad Daniyal — AI Engineer Portfolio",
    locale: "en_US",
    type: "profile",
    firstName: "Muhammad",
    lastName: "Daniyal",
    username: "aurabydaniyal",
  },
  twitter: {
    card: "summary_large_image",
    title: "Muhammad Daniyal | AI Engineer in Lahore, Pakistan",
    description,
  },
};

export const viewport: Viewport = { themeColor: "#050505" };

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": `${siteUrl}/#profilepage`,
      url: siteUrl,
      name: "Muhammad Daniyal — AI Engineer Portfolio",
      description,
      isPartOf: { "@id": `${siteUrl}/#website` },
      mainEntity: { "@id": `${siteUrl}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Muhammad Daniyal",
      alternateName: ["aurabydaniyal", "Daniyal", "Muhammad Daniyal AI Engineer"],
      jobTitle: "AI Engineer | Computer Vision & AI Applications",
      description,
      url: siteUrl,
      image: `${siteUrl}/agent-sphere-v4.png`,
      email: "mailto:aurabydaniyal@gmail.com",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lahore",
        addressRegion: "Punjab",
        addressCountry: "PK",
      },
      homeLocation: {
        "@type": "Place",
        name: "Lahore, Punjab, Pakistan",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Superior University",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Lahore",
          addressCountry: "PK",
        },
      },
      sameAs: [
        "https://github.com/aurabydaniyal",
        "https://www.linkedin.com/in/muhammaddaniyal-ai-engineer/",
        "https://vision-lens-v1.vercel.app",
      ],
      hasCredential: [
        { "@type": "EducationalOccupationalCredential", name: "Introduction to Generative AI", recognizedBy: { "@type": "Organization", name: "Google Cloud" } },
        { "@type": "EducationalOccupationalCredential", name: "Claude 101", recognizedBy: { "@type": "Organization", name: "Anthropic" } },
        { "@type": "EducationalOccupationalCredential", name: "Introduction to Agent Skills", recognizedBy: { "@type": "Organization", name: "Anthropic" } },
        { "@type": "EducationalOccupationalCredential", name: "Introduction to Model Context Protocol", recognizedBy: { "@type": "Organization", name: "Anthropic" } },
        { "@type": "EducationalOccupationalCredential", name: "AI Fluency: AI Capabilities & Limitations", recognizedBy: { "@type": "Organization", name: "Anthropic" } },
        { "@type": "EducationalOccupationalCredential", name: "Introduction to SQL", recognizedBy: { "@type": "Organization", name: "Sololearn" } },
      ],
      knowsAbout: [
        "Artificial Intelligence",
        "Large Language Models (LLMs)",
        "Retrieval-Augmented Generation (RAG)",
        "Model Context Protocol (MCP)",
        "Computer Vision",
        "YOLOv26",
        "PyTorch",
        "LoRA",
        "OpenCV",
        "MediaPipe",
        "OCR",
        "Image Segmentation",
        "Image Classification",
        "CNN",
        "LangChain",
        "Python",
        "FastAPI",
        "Rust",
        "Rust Backend APIs",
        "Blockchain Development",
        "React.js",
        "Next.js",
        "Three.js",
        "TypeScript",
        "PostgreSQL",
        "Qdrant",
        "Android Development",
      ],
    },
    {
      "@type": "ItemList",
      "@id": `${siteUrl}/#projects`,
      name: "Featured AI & Software Projects by Muhammad Daniyal",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          item: {
            "@type": "SoftwareApplication",
            name: "SightSpoke",
            applicationCategory: "WebApplication",
            url: "https://github.com/aurabydaniyal/sightspoke",
            author: { "@id": `${siteUrl}/#person` },
          },
        },
        {
          "@type": "ListItem",
          position: 2,
          item: {
            "@type": "SoftwareApplication",
            name: "DNOVA",
            applicationCategory: "CommunicationApplication",
            operatingSystem: "Android",
            url: "https://github.com/aurabydaniyal?tab=repositories",
            author: { "@id": `${siteUrl}/#person` },
          },
        },
        {
          "@type": "ListItem",
          position: 3,
          item: {
            "@type": "SoftwareApplication",
            name: "Vision Lens",
            applicationCategory: "UtilitiesApplication",
            url: "https://vision-lens-v1.vercel.app",
            author: { "@id": `${siteUrl}/#person` },
          },
        },
        {
          "@type": "ListItem",
          position: 4,
          item: {
            "@type": "SoftwareApplication",
            name: "Resumind AI",
            applicationCategory: "BusinessApplication",
            url: "https://github.com/aurabydaniyal?tab=repositories",
            author: { "@id": `${siteUrl}/#person` },
          },
        },
        {
          "@type": "ListItem",
          position: 5,
          item: {
            "@type": "SoftwareApplication",
            name: "DETA AI",
            alternateName: ["Muhammad Daniyal AI", "Daniyal's Bot"],
            applicationCategory: "WebApplication",
            url: `${siteUrl}/chat`,
            author: { "@id": `${siteUrl}/#person` },
          },
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Muhammad Daniyal | AI Engineer Portfolio",
      description,
      inLanguage: "en",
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
