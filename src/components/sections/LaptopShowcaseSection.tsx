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
    stiffness: 180,
    damping: 28,
    mass: 0.2,
  });

  // Beat 1 (enter + open): 0.08 -> 0.48 | Hold: 0.48 -> 0.58 | Beat 2 (close + shrink + exit): 0.58 -> 0.78
  const unitScale = useTransform(
    smoothProgress,
    [0.08, 0.31, 0.48, 0.58, 0.78],
    [0.54, 0.88, 1.04, 1.04, 0.52],
  );
  const unitOpacity = useTransform(
    smoothProgress,
    [0.08, 0.20, 0.66, 0.78],
    [0, 1, 1, 0],
  );

  // Hinged lid: Closed (-88.5deg) -> Open (0deg) on first scroll -> Hold -> Closed (-88.5deg) on second scroll
  const lidRotateX = useTransform(
    smoothProgress,
    [0.26, 0.46, 0.57, 0.70],
    ["-88.5deg", "0deg", "0deg", "-88.5deg"],
  );

  // Screen greeting reveals as lid opens and fades before lid closes
  const screenTextOpacity = useTransform(
    smoothProgress,
    [0.39, 0.48, 0.56, 0.63],
    [0, 1, 1, 0],
  );
  const screenTextY = useTransform(
    smoothProgress,
    [0.39, 0.48, 0.56, 0.63],
    [12, 0, 0, -10],
  );

  const glowOpacity = useTransform(
    smoothProgress,
    [0.22, 0.46, 0.58, 0.75],
    [0, 0.95, 0.95, 0],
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
              ? { opacity: 1, scale: 1 }
              : {
                  opacity: unitOpacity,
                  scale: unitScale,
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
