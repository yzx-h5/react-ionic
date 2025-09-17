export interface CarouselItem {
  imageUrl: string;
  link: string;
  title?: string;
  description?: string;
}

export interface CarouselProps {
  items: CarouselItem[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
  showDots?: boolean;
  showArrows?: boolean;
  height?: string;
  // 可收起/展开配置
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  hoverToExpand?: boolean;
  clickToToggle?: boolean;
  collapsedHeight?: string;
  expandedHeight?: string; // 若未提供，使用 height 作为展开高度
  animationDurationMs?: number;
}
