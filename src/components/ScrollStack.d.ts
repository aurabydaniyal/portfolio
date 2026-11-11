import type { CSSProperties, ReactNode } from "react";

export interface ScrollStackItemProps {
  children?: ReactNode;
  itemClassName?: string;
  style?: CSSProperties;
}

export declare const ScrollStackItem: React.FC<ScrollStackItemProps>;

export interface ScrollStackProps {
  children?: ReactNode;
  className?: string;
  itemDistance?: number | string;
  itemStackDistance?: number | string;
  stackPosition?: number | string;
  itemScale?: number;
  baseScale?: number;
  dimAmount?: number;
  blurAmount?: number;
  tiltAmount?: number;
  rotationAmount?: number;
  holdDistance?: number | string;
  smoothScroll?: boolean;
  snap?: boolean;
  useWindowScroll?: boolean;
  onStackComplete?: () => void;
}

declare const ScrollStack: React.FC<ScrollStackProps>;
export default ScrollStack;

