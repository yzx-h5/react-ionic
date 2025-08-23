import React, { Suspense, lazy } from 'react';
import { Icons, getIcon } from '../../utils/iconRegistry';

interface LazyIconProps {
  name: keyof typeof Icons;
  className?: string;
  size?: string;
  color?: string;
  style?: React.CSSProperties;
}

// 图标加载占位符
const IconPlaceholder: React.FC<{ size?: string }> = ({ size = '24px' }) => (
  <div
    style={ {
      width: size,
      height: size,
      backgroundColor: '#f0f0f0',
      borderRadius: '4px',
      display: 'inline-block'
    } }
  />
);

// 懒加载图标组件
const LazyIcon: React.FC<LazyIconProps> = ({
  name,
  className = '',
  size = '24px',
  color = 'currentColor',
  style = {}
}) => {
  const icon = getIcon(name);

  if (!icon) {
    console.warn(`Icon "${name}" not found`);
    return <IconPlaceholder size={ size } />;
  }

  // 修复：ion-icon 不是有效的 JSX 元素，需使用 React 组件或自定义组件
  // 假设 icon 是一个 React 组件（如 SVG），否则需动态 import
  return (
    <Suspense fallback={ <IconPlaceholder size={ size } /> }>
      { React.createElement(icon, {
        className,
        style: {
          fontSize: size,
          color,
          ...style
        }
      }) }
    </Suspense>
  );

};

export default LazyIcon;
