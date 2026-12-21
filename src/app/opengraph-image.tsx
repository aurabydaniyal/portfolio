import { ImageResponse } from "next/og";

export const alt = "Muhammad Daniyal — AI Engineer in Lahore, Pakistan | LLMs, RAG, Computer Vision & Rust";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #050505 0%, #111114 55%, #060608 100%)",
          color: "#f5f5f5",
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#a3a3a8",
          }}
        >
          <span>AURABYDANIYAL</span>
          <span>LAHORE, PAKISTAN</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 78,
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1.04,
              color: "#ffffff",
            }}
          >
            Muhammad Daniyal
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 500,
              color: "#d4d4d8",
              lineHeight: 1.3,
            }}
          >
            AI Engineer · Computer Vision · LLMs &amp; RAG · Rust
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {["LLMs & RAG", "YOLOv26 & PyTorch", "FastAPI & Rust", "Next.js & TypeScript"].map((tag) => (
            <div
              key={tag}
              style={{
                padding: "10px 20px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.22)",
                background: "rgba(255,255,255,0.06)",
                fontSize: 20,
                color: "#f4f4f5",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
