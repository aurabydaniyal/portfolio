import type { CSSProperties } from "react";

export interface AeroShardsProps {
  shardColor?: string;
  accentColor?: string;
  backgroundColor?: string;
  lightMode?: boolean;
  placement?: "full" | "center" | "diagonal" | "orbit";
  material?: "glass" | "chrome" | "matte" | "crystal";
  count?: number;
  shardSize?: number;
  spread?: number;
  twist?: number;
  billow?: number;
  speed?: number;
  scale?: number;
  depthOfField?: number;
  glow?: number;
  grain?: number;
  vignette?: number;
  intro?: boolean;
  mouseInteraction?: boolean;
  mouseStrength?: number;
  markers?: "plus" | "dot" | "cross" | "none";
  pulseOnClick?: boolean;
  holdToGather?: boolean;
  parallax?: number;
  paused?: boolean;
  dpr?: number;
  className?: string;
  style?: CSSProperties;
  onError?: (error: Error) => void;
}

declare const AeroShards: React.FC<AeroShardsProps>;
export default AeroShards;

