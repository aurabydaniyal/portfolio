import { siteConfig } from "@/data/site-config";
import HeroContactCard from "@/components/ui/HeroContactCard";
import HeroActions from "@/components/ui/HeroActions";
import { EncryptedText } from "@/components/ui/encrypted-text";
import { PinContainer } from "@/components/ui/3d-pin";

export default function HeroSection() {
  return (
    <section id="home" className="hero">
      <div className="container hero-grid">
        <div>
          <p className="hero-role hero-enter" style={{ ["--i" as string]: 0 }}>
            <i aria-hidden="true" />
            <EncryptedText
              text={siteConfig.role}
              revealDelayMs={28}
              flipDelayMs={45}
              encryptedClassName="enc-scramble"
              revealedClassName="enc-revealed"
            />
          </p>
          <p className="eyebrow hero-enter" style={{ ["--i" as string]: 1, marginTop: 18 }}>AI Engineering · Computer Vision · Full-Stack AI</p>
          <h1 className="hero-enter" style={{ ["--i" as string]: 2 }}>
            <span className="sr-only">Muhammad Daniyal — AI Engineer in Lahore, Pakistan: </span>
            Building AI into <span className="grad">useful products.</span>
          </h1>
          <p className="lead hero-enter" style={{ ["--i" as string]: 3 }}>
            I build AI-powered applications combining LLMs, RAG, computer vision and modern web development — from
            Python APIs to interfaces people can actually use.
          </p>
          <HeroActions />
          <ul className="chips hero-enter" style={{ listStyle: "none", padding: 0, margin: 0, ["--i" as string]: 5 }}>
            {["AI APPLICATIONS", "COMPUTER VISION", "LLM + RAG", "FULL-STACK DEVELOPMENT"].map((c) => (
              <li key={c} className="chip">{c}</li>
            ))}
          </ul>
        </div>

        <div className="hero-contact-slot hero-contact-slot--mobile hero-enter" style={{ ["--i" as string]: 3 }}>
          <HeroContactCard />
        </div>

        <div className="hero-enter" style={{ ["--i" as string]: 3 }}>
        <PinContainer
          title="vision-lens-v1.vercel.app"
          href="https://vision-lens-v1.vercel.app"
        >
        <div className="window mono" role="img" aria-label="Illustrative graphic: computer-vision detection, OCR overlay, retrieval nodes and an API snippet. Not a real product screenshot.">
          <div className="window-bar">
            <i /><i /><i />
            <span>vision-lens · illustration</span>
          </div>
          <div className="window-body">
            <div className="scene">
              <div className="bbox" style={{ left: "14%", top: "22%", width: "34%", height: "38%" }}><b>object</b></div>
              <div className="bbox two" style={{ left: "56%", top: "30%", width: "28%", height: "30%" }}><b>text</b></div>
              <div className="ocr-line">
                <span>Bienvenue</span> → <em>Welcome</em>
              </div>
            </div>
            <div className="panel-row">
              <div className="mini">
                <h4>RAG retrieval</h4>
                <div className="nodes">
                  <span className="node">D</span><span className="link" />
                  <span className="node">E</span><span className="link" />
                  <span className="node">V</span><span className="link" />
                  <span className="node">L</span>
                </div>
              </div>
              <div className="mini code">
                <h4>API</h4>
                <span className="k">POST</span> <span className="s">/api/ocr</span>
                <br />→ {"{ text, boxes }"}
              </div>
            </div>
            <p className="illus-note">Hover or Touch to Action</p>
          </div>
        </div>
        </PinContainer>
        </div>
      </div>
    </section>
  );
}
