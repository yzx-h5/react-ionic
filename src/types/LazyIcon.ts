import React from 'react';
import { Icons } from '../utils/iconRegistry';

export interface LazyIconProps {
  name: keyof typeof Icons;
  className?: string;
  size?: string;
  color?: string;
  style?: React.CSSProperties;
}

