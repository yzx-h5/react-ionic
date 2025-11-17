import React, { Suspense, lazy } from 'react';
import { getIcon } from '../../utils/iconRegistry';
import { LazyIconProps } from '../../types/LazyIcon';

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
