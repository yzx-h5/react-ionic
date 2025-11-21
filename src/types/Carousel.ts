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
  
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  hoverToExpand?: boolean;
  clickToToggle?: boolean;
  collapsedHeight?: string;
  expandedHeight?: string; 
  animationDurationMs?: number;
}
