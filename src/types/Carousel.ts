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
}
