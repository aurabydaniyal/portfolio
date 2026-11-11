"use client";

import type { CSSProperties, ReactNode } from "react";
import LiquidGlass from "liquid-glass-react";
import GlassSurface from "@/components/GlassSurface";

/**
 * iOS Liquid Glass panel combining React Bits GlassSurface with iOS-inspired
 * multi-layer specular highlights, translucent blur, and liquid-glass-react integration.
 */
export default function Glass({
  children,
  className = "",
  radius = 18,
  style,
}: {
  children: ReactNode;
  className?: string;
  radius?: number;
  style?: CSSProperties;
}) {
  return (
    <GlassSurface
      width="100%"
      height="100%"
      borderRadius={radius}
      refraction={false}
      backgroundOpacity={0.14}
      saturation={1.45}
      className={`glass-card ios-liquid-glass ${className}`.trim()}
      style={style}
    >
      {children}
    </GlassSurface>
  );
}

/**
 * Interactive floating pill / button powered by `liquid-glass-react`.
 */
export function LiquidGlassPill({
  children,
  className = "",
  cornerRadius = 999,
  padding = "10px 18px",
  blurAmount = 0.08,
  saturation = 150,
  displacementScale = 42,
  aberrationIntensity = 1.5,
  elasticity = 0.12,
  onClick,
  style,
}: {
  children: ReactNode;
  className?: string;
  cornerRadius?: number;
  padding?: string;
  blurAmount?: number;
  saturation?: number;
  displacementScale?: number;
  aberrationIntensity?: number;
  elasticity?: number;
  onClick?: () => void;
  style?: CSSProperties;
}) {
  return (
    <LiquidGlass
      cornerRadius={cornerRadius}
      padding={padding}
      blurAmount={blurAmount}
      saturation={saturation}
      displacementScale={displacementScale}
      aberrationIntensity={aberrationIntensity}
      elasticity={elasticity}
      onClick={onClick}
      className={className}
      style={style}
    >
      {children}
    </LiquidGlass>
  );
}
