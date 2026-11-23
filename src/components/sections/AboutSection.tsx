import Reveal from "@/components/ui/Reveal";
import { EncryptedText } from "@/components/ui/encrypted-text";
import { siteConfig } from "@/data/site-config";

const ABOUT_FACTS = [
  { label: "Location", value: siteConfig.location },
  { label: "Education", value: "BS Computer Science · Superior University (2028)" },
  { label: "Focus", value: "Computer Vision · LLM Apps · RAG" },
  { label: "Also", value: "Full-stack development" },
  { label: "Approach", value: "Useful apps, not just demos" },
];

export default function AboutSection() {
  return (
    <section id="about" className="section">
      <div className="container about-grid">
        <Reveal>
          <p className="eyebrow">01 — About</p>
          <h2 className="h-section">
            <EncryptedText
              text="Practical AI, built end to end."
              revealDelayMs={38}
              encryptedClassName="enc-scramble"
              revealedClassName="enc-revealed"
            />
          </h2>
          <p className="lead">
            I&apos;m {siteConfig.name}, an AI Engineer and BS Computer Science student focused on turning modern AI
            models into useful applications. I work across LLM-powered features, Retrieval-Augmented Generation (RAG),
            computer-vision models and full-stack web development.
          </p>
          <p className="lead" style={{ marginTop: 16 }}>
            I enjoy connecting Python and FastAPI backends with modern web interfaces and databases that fit the
            problem — and I learn by building, testing and improving.
          </p>
        </Reveal>

        <Reveal delay={120}>
          <div className="flex justify-center">
            <div className="group w-full max-w-[380px] cursor-pointer transform transition-all duration-500 hover:scale-[1.03] hover:-rotate-1">
              <div className="relative z-10 overflow-hidden rounded-3xl border border-black/10 dark:border-white/10 bg-gradient-to-br from-white via-[#f4f4f6] to-white dark:from-[#010101] dark:via-[#090909] dark:to-[#010101] text-zinc-900 dark:text-white shadow-2xl backdrop-blur-xl transition-all duration-700 hover:border-black/25 dark:hover:border-white/25 dark:hover:shadow-white/5">
                {/* Ambient shimmer & glowing orbs */}
                <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
                  <div className="absolute inset-0 bg-gradient-to-tr from-black/[0.03] to-black/[0.08] dark:from-white/5 dark:to-white/10 opacity-40 group-hover:opacity-60 transition-opacity duration-500" />
                  <div
                    style={{ animationDelay: "0.5s" }}
                    className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-gradient-to-tr from-black/10 dark:from-white/10 to-transparent blur-3xl opacity-30 group-hover:opacity-50 transform group-hover:scale-110 transition-all duration-700 animate-bounce"
                  />
                  <div className="absolute top-10 left-10 h-16 w-16 rounded-full bg-black/5 dark:bg-white/5 blur-xl animate-ping" />
                  <div
                    style={{ animationDelay: "1s" }}
                    className="absolute bottom-16 right-16 h-12 w-12 rounded-full bg-black/5 dark:bg-white/5 blur-lg animate-ping"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/5 dark:via-white/5 to-transparent transform -skew-x-12 translate-x-full group-hover:translate-x-[-200%] transition-transform duration-1000" />
                </div>

                {/* Card content */}
                <div className="relative z-10 p-7 sm:p-8">
                  <div className="flex flex-col items-center text-center">
                    {/* Circular Chatbot Sphere Logo with animated pulsing rings */}
                    <div className="relative mb-5">
                      <div className="pointer-events-none absolute inset-0 rounded-full border-2 border-black/15 dark:border-white/20 animate-ping" aria-hidden="true" />
                      <div
                        style={{ animationDelay: "0.5s" }}
                        className="pointer-events-none absolute inset-0 rounded-full border border-black/10 dark:border-white/10 animate-pulse"
                        aria-hidden="true"
                      />
                      <div className="relative rounded-full p-3.5 backdrop-blur-lg border border-black/15 dark:border-white/20 bg-gradient-to-br from-zinc-900 to-black shadow-2xl transform group-hover:rotate-12 group-hover:scale-110 transition-all duration-500 hover:shadow-white/20">
                        <div className="transform group-hover:-rotate-12 transition-transform duration-700">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/agent-sphere-v4.png"
                            alt="Muhammad Daniyal AI Agent Emblem"
                            width={52}
                            height={52}
                            decoding="async"
                            className="h-13 w-13 rounded-full object-contain filter drop-shadow-lg"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Title */}
                    <div className="mb-4 transform group-hover:scale-105 transition-transform duration-300">
                      <p className="text-2xl sm:text-[26px] font-bold tracking-tight bg-gradient-to-r from-zinc-900 via-zinc-700 to-zinc-900 dark:from-white dark:via-gray-200 dark:to-white bg-clip-text text-transparent">
                        {siteConfig.name}
                      </p>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
                        AI Engineer · Profile
                      </p>
                    </div>

                    {/* Education & Background Facts */}
                    <div className="w-full space-y-2.5 text-left border-t border-black/10 dark:border-white/10 pt-4">
                      {ABOUT_FACTS.map((item) => (
                        <div
                          key={item.label}
                          className="flex items-start justify-between gap-3 text-[13px] leading-snug"
                        >
                          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 shrink-0 pt-0.5">
                            {item.label}
                          </span>
                          <span className="text-right font-medium text-zinc-800 dark:text-gray-200 group-hover:dark:text-white transition-colors duration-300">
                            {item.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Glowing Divider */}
                    <div className="mt-6 h-0.5 w-1/3 rounded-full bg-gradient-to-r from-transparent via-zinc-900 dark:via-white to-transparent transform group-hover:w-1/2 group-hover:h-1 transition-all duration-500 animate-pulse" />

                    {/* Status indicator dots */}
                    <div className="mt-4 flex space-x-2 opacity-60 group-hover:opacity-100 transition-opacity duration-300" aria-hidden="true">
                      <div className="h-2 w-2 rounded-full bg-zinc-900 dark:bg-white animate-bounce" />
                      <div style={{ animationDelay: "0.1s" }} className="h-2 w-2 rounded-full bg-zinc-900 dark:bg-white animate-bounce" />
                      <div style={{ animationDelay: "0.2s" }} className="h-2 w-2 rounded-full bg-zinc-900 dark:bg-white animate-bounce" />
                    </div>
                  </div>
                </div>

                {/* Corner accent glints */}
                <div className="pointer-events-none absolute top-0 left-0 h-20 w-20 rounded-br-3xl bg-gradient-to-br from-black/10 dark:from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" aria-hidden="true" />
                <div className="pointer-events-none absolute bottom-0 right-0 h-20 w-20 rounded-tl-3xl bg-gradient-to-tl from-black/10 dark:from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" aria-hidden="true" />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
