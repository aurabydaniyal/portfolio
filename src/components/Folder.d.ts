import type { ComponentType, CSSProperties, ReactNode } from "react";

declare const Folder: ComponentType<{
  items?: Array<string | number | { title?: string; description?: string; image?: string; alt?: string; content?: ReactNode }>;
  label?: string;
  mode?: "flap" | "book";
  variant?: "solid" | "glass" | "matte";
  color?: string;
  paperColor?: string;
  tabPosition?: "left" | "center" | "right";
  layout?: "spread" | "row" | "stack";
  size?: number;
  openOn?: "click" | "hover";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onItemClick?: (item: unknown, index: number) => void;
  onItemDrop?: (item: unknown, index: number) => void;
  draggable?: boolean;
  zoomOnClick?: boolean;
  peek?: boolean;
  intro?: boolean;
  tilt?: number;
  bounce?: number;
  speed?: number;
  frost?: number;
  closeOnOutsideClick?: boolean;
  theme?: "dark" | "light";
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}>;
export default Folder;

