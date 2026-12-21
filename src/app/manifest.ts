import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Muhammad Daniyal — AI Engineer Portfolio",
    short_name: "Muhammad Daniyal",
    description:
      "AI Engineer in Lahore, Pakistan building LLM, RAG, Computer Vision, Rust, and full-stack AI applications.",
    start_url: "/",
    display: "standalone",
    background_color: "#050505",
    theme_color: "#050505",
    icons: [
      {
        src: "/agent-sphere-v4.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
