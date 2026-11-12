import Reveal from "@/components/ui/Reveal";
import { EncryptedText } from "@/components/ui/encrypted-text";
import ContactFolder from "@/components/ui/ContactFolder";
import { mailtoHref } from "@/data/site-config";

export default function ContactSection() {
  const mailto = mailtoHref();
  return (
    <section id="contact" className="section">
      <div className="container">
        <Reveal>
          <div className="contact-free">
            <p className="eyebrow">06 — Contact</p>
            <h2 className="h-section">
              <EncryptedText
                text="Have an idea worth building?"
                revealDelayMs={45}
                encryptedClassName="enc-scramble"
                revealedClassName="enc-revealed"
              />
            </h2>
            <p className="lead" style={{ marginInline: "auto" }}>
              Let&apos;s turn a practical problem into a thoughtful AI-powered product — AI applications, computer
              vision, internships or software projects.
            </p>
            <div className="contact-cta-row">
              {mailto && (
                <a href={mailto} className="btn btn-primary" id="lets-connect">
                  Let’s Connect →
                </a>
              )}
              <a href="#work" className="btn">
                Explore My Work
              </a>
            </div>

            <ContactFolder />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
