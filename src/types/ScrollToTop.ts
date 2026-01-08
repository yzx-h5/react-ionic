import { RefObject } from 'react';

export interface ScrollToTopProps {
  containerRef: RefObject<HTMLElement>;
  bottom?: number;
  right?: number;
}

