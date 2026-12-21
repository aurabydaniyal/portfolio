import type { ReactNode } from "react";
import {
  siAndroidstudio,
  siExpress,
  siFastapi,
  siFlask,
  siFlutter,
  siGithub,
  siHuggingface,
  siJavascript,
  siLangchain,
  siMediapipe,
  siMongodb,
  siMysql,
  siN8n,
  siNextdotjs,
  siNodedotjs,
  siOllama,
  siOpencv,
  siPostgresql,
  siPostman,
  siPython,
  siReact,
  siRust,
  siTailwindcss,
  siTypescript,
} from "simple-icons";

type BrandIcon = { path: string } | "chromadb" | "antigravity";

export interface SkillBrand {
  name: string;
  category: string;
  icon: BrandIcon;
}

export const SKILL_BRANDS: SkillBrand[] = [
  { name: "Rust", category: "Systems · Backend", icon: siRust },
  { name: "React", category: "Frontend", icon: siReact },
  { name: "Next.js", category: "Full-Stack", icon: siNextdotjs },
  { name: "Node.js", category: "Backend", icon: siNodedotjs },
  { name: "Express.js", category: "Backend API", icon: siExpress },
  { name: "MongoDB", category: "NoSQL DB", icon: siMongodb },
  { name: "PostgreSQL", category: "Relational DB", icon: siPostgresql },
  { name: "MySQL", category: "Relational DB", icon: siMysql },
  { name: "ChromaDB", category: "Vector DB", icon: "chromadb" },
  { name: "LangChain", category: "AI / LLM", icon: siLangchain },
  { name: "Ollama", category: "Local LLM", icon: siOllama },
  { name: "FastAPI", category: "Python API", icon: siFastapi },
  { name: "Flask", category: "Python Web", icon: siFlask },
  { name: "React Native", category: "Mobile", icon: siReact },
  { name: "Flutter", category: "Mobile", icon: siFlutter },
  { name: "Android Studio", category: "Android", icon: siAndroidstudio },
  { name: "Antigravity", category: "Agentic IDE", icon: "antigravity" },
  { name: "Postman", category: "API Testing", icon: siPostman },
  { name: "TypeScript", category: "Language", icon: siTypescript },
  { name: "JavaScript", category: "Language", icon: siJavascript },
  { name: "Tailwind CSS", category: "Styling", icon: siTailwindcss },
  { name: "OpenCV", category: "Vision", icon: siOpencv },
  { name: "Python", category: "AI / Core", icon: siPython },
  { name: "Hugging Face", category: "AI Models", icon: siHuggingface },
  { name: "MediaPipe", category: "Vision", icon: siMediapipe },
  { name: "Git & GitHub", category: "Workflow", icon: siGithub },
  { name: "n8n", category: "Automation", icon: siN8n },
];

/** Renders a clean strictly monochrome SVG mark for any skill brand. */
export function BrandGlyph({ icon, size = 22 }: { icon: BrandIcon; size?: number }) {
  if (icon === "chromadb") {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <ellipse cx="12" cy="6" rx="7" ry="3" />
        <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
      </svg>
    );
  }
  if (icon === "antigravity") {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3L4.5 20h3.3l1.7-4h5l1.7 4h3.3L12 3z" />
        <path d="M9.8 13.2a6.2 6.2 0 0 1 4.4 0" />
        <circle cx="12" cy="8.5" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d={icon.path} />
    </svg>
  );
}

function Mark({ icon, name }: { icon: BrandIcon; name: string }) {
  return (
    <span className="logo-chip">
      <BrandGlyph icon={icon} size={22} />
      <span>{name}</span>
    </span>
  );
}

export function getLogoItems(): { node: ReactNode; title: string; ariaLabel: string }[] {
  return SKILL_BRANDS.map((b) => ({
    node: <Mark icon={b.icon} name={b.name} />,
    title: b.name,
    ariaLabel: b.name,
  }));
}
