"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";

export default function LaptopShowcaseSection() {
  const stageRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    mass: 0.25,
  });

  // Small -> Large -> Hold -> Shrink & Hide before next section
  const unitScale = useTransform(
    smoothProgress,
    [0.06, 0.34, 0.60, 0.86],
    [0.44, 1.02, 1.06, 0.54],
  );
  const unitY = useTransform(
    smoothProgress,
    [0.06, 0.32, 0.64, 0.88],
    [48, 0, 0, -40],
  );
  const unitOpacity = useTransform(
    smoothProgress,
    [0.05, 0.16, 0.70, 0.85],
    [0, 1, 1, 0],
  );

  // MacBook lid hinges smoothly: Shut (-88.5deg) -> Open (0deg) -> Hold -> Shut (-88.5deg)
  const lidRotateX = useTransform(
    smoothProgress,
    [0.10, 0.36, 0.58, 0.78],
    ["-88.5deg", "0deg", "0deg", "-88.5deg"],
  );

  // Screen text fades cleanly once lid opens and dims before lid shuts
  const screenTextOpacity = useTransform(
    smoothProgress,
    [0.24, 0.36, 0.56, 0.67],
    [0, 1, 1, 0],
  );
  const screenTextY = useTransform(
    smoothProgress,
    [0.24, 0.36, 0.56, 0.67],
    [14, 0, 0, -10],
  );

  // Keyboard base shadows appear softly when the unit arrives
  const glowOpacity = useTransform(
    smoothProgress,
    [0.14, 0.36, 0.58, 0.82],
    [0, 0.9, 1, 0],
  );

  return (
    <section
      ref={stageRef}
      className="laptop-stage"
      aria-label="Muhammad Daniyal AI Engineer MacBook showcase"
    >
      <div className="laptop-sticky">
        <motion.div
          className="laptop-glow"
          aria-hidden="true"
          style={shouldReduceMotion ? { opacity: 0.85 } : { opacity: glowOpacity }}
        />

        <motion.div
          className="laptop-motion"
          style={
            shouldReduceMotion
              ? { opacity: 1, scale: 1, y: 0 }
              : {
                  opacity: unitOpacity,
                  scale: unitScale,
                  y: unitY,
                }
          }
        >
          <div className="mac-scaler">
            <div className="mac-laptop">
              <motion.div
                className="mac-screen"
                style={{
                  transformPerspective: 1900,
                  rotateX: shouldReduceMotion ? "0deg" : lidRotateX,
                }}
              >
                <div className="mac-header" aria-hidden="true">
                  <span className="mac-camera" />
                </div>

                <motion.div
                  className="mac-screen-content"
                  style={
                    shouldReduceMotion
                      ? { opacity: 1, y: 0 }
                      : { opacity: screenTextOpacity, y: screenTextY }
                  }
                >
                  <span className="mac-eyebrow mono">
                    AI ENGINEER · LLMs · COMPUTER VISION
                  </span>
                  <p className="mac-text-title">Hello, it&apos;s me Daniyal</p>
                  <p className="mac-text-sub">
                    The AI Engineer building useful, grounded intelligent systems.
                  </p>
                </motion.div>
              </motion.div>

              <div className="mac-keyboard" aria-hidden="true" />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
