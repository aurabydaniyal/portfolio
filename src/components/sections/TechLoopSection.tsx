import LogoLoop from "@/components/LogoLoop";
import { getLogoItems } from "@/data/logos";

interface TechLoopSectionProps {
  showHeading?: boolean;
  variant?: "default" | "footer";
}

export default function TechLoopSection({
  showHeading = true,
  variant = "default",
}: TechLoopSectionProps) {
  const logos = getLogoItems();
  return (
    <section
      className={`tech-loop${variant === "footer" ? " tech-loop--footer" : ""}`}
      aria-label="Technologies I work with"
    >
      {showHeading && <p className="eyebrow tech-loop__label">Tools &amp; technologies I use</p>}
      <LogoLoop
        logos={logos}
        speed={55}
        logoHeight={26}
        gap={44}
        fadeOut
        fadeOutWidth={0.12}
        pauseOnHover
        draggable
        scaleOnHover
        ariaLabel="Technology logos"
      />
    </section>
  );
}
