import React, { Suspense, lazy } from 'react';
import './index.scss';
import { getIcon } from '../../utils/iconRegistry';
import { LazyIconProps } from '../../types/LazyIcon';


const IconPlaceholder: React.FC<{ size?: string }> = ({ size = '24px' }) => (
  <div
    className="icon-placeholder"
    style={ {
      width: size,
      height: size
    } }
  />
);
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
