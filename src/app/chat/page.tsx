import ChatPageClient from "@/components/ui/ChatPageClient";
import { getSiteUrl } from "@/lib/site-url";

const siteUrl = getSiteUrl();

const chatJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${siteUrl}/chat#webpage`,
      url: `${siteUrl}/chat`,
      name: "DETA AI — Muhammad Daniyal AI & Portfolio Assistant",
      description:
        "Chat with DETA AI (Muhammad Daniyal AI / Daniyal's Bot), a Qdrant RAG-powered AI assistant built by Muhammad Daniyal in Lahore, Pakistan.",
      isPartOf: { "@id": `${siteUrl}/#website` },
      about: { "@id": `${siteUrl}/#person` },
      mainEntity: { "@id": `${siteUrl}/chat#deta-ai` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${siteUrl}/chat#deta-ai`,
      name: "DETA AI",
      alternateName: ["Muhammad Daniyal AI", "Daniyal's Bot", "Deta Intelligence"],
      applicationCategory: "WebApplication",
      operatingSystem: "Any",
      url: `${siteUrl}/chat`,
      description:
        "Official RAG-powered personal AI companion created by Muhammad Daniyal (AI Engineer in Lahore, Pakistan) to answer questions about his projects, skills, certifications, and engineering experience.",
      creator: { "@id": `${siteUrl}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
  ],
};

export default function ChatbotPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(chatJsonLd) }}
      />
      <section className="sr-only" aria-label="About DETA AI — Muhammad Daniyal AI Assistant">
        <h2>DETA AI — Muhammad Daniyal AI (Daniyal&apos;s Bot)</h2>
        <p>
          DETA AI (also known as Muhammad Daniyal AI and Daniyal&apos;s Bot) is the official
          Retrieval-Augmented Generation (RAG) portfolio assistant built by Muhammad Daniyal
          (aurabydaniyal), an AI Engineer based in Lahore, Pakistan.
        </p>
        <p>
          Visitors, recruiters, and engineers can ask DETA AI about Muhammad Daniyal&apos;s built
          AI and full-stack projects including SightSpoke, DNOVA Android Chat App, Vision Lens
          (YOLOv26, PyTorch, LoRA, OCR), Resumind AI, Offline PDF RAG Chatbot, and AI Sign Language
          Reader, as well as his skills in Python, FastAPI, Rust backend APIs, Next.js, Computer
          Vision, LLMs, and verified certifications from Google Cloud, Anthropic, and Sololearn.
        </p>
      </section>
      <ChatPageClient />
    </>
  );
}
