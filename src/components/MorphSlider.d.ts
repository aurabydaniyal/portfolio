import type { HTMLAttributes } from "react";

export interface MorphSliderItem {
  image: string;
  caption?: string;
}

export interface MorphSliderProps extends HTMLAttributes<HTMLDivElement> {
  items?: MorphSliderItem[];
  startIndex?: number;
  activeIndex?: number;
  onIndexChange?: (index: number) => void;
  transition?: "melt" | "ripple" | "shear" | "swirl";
  duration?: number;
  ease?: string;
  intensity?: number;
  scale?: number;
  aberration?: number;
  drift?: number;
  autoplay?: boolean;
  autoplayDelay?: number;
  loop?: boolean;
  radius?: number;
  overlayColor?: string;
  showCaptions?: boolean;
  showControls?: boolean;
  showIndicators?: boolean;
  dprCap?: number;
}

declare const MorphSlider: (props: MorphSliderProps) => React.JSX.Element;
export default MorphSlider;
