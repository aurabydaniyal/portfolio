import Reveal from "@/components/ui/Reveal";
import { EncryptedText } from "@/components/ui/encrypted-text";
import CertificationsExpandable from "@/components/expandable-card-demo-standard";

export default function CertificationsSection() {
  return (
    <section id="certifications" className="section">
      <div className="container">
        <Reveal>
          <p className="eyebrow">05 — Certifications</p>
          <h2 className="h-section">
            <EncryptedText
              text="Verified AI & engineering credentials"
              revealDelayMs={42}
              encryptedClassName="enc-scramble"
              revealedClassName="enc-revealed"
            />
          </h2>
          <p className="lead">
            Focused certifications from Google Cloud, Anthropic, and Sololearn supporting practical LLM, MCP, agentic,
            and database workflows.
          </p>
        </Reveal>

        <Reveal delay={90}>
          <div className="cert-shell">
            <CertificationsExpandable />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
