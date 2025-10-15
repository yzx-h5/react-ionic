import React, { useEffect, useState } from 'react';
import { IonCard, IonCardContent, IonIcon, IonText } from '@ionic/react';
import * as icons from 'ionicons/icons';
import { StatCardProps } from '@/types/StatCard';

import './index.scss';
const StatCard: React.FC<StatCardProps> = ({ title, value, color, icon, unit = '', onClick, disabled = false }) => {
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    const duration = 2000; // 2秒动画
    const increment = end / (duration / 16); // 60fps

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setAnimatedValue(end);
        clearInterval(timer);
      } else {
        setAnimatedValue(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value]);

  // 动态获取图标
  const getIcon = (iconName: string) => {
    return (icons as any)[iconName] || icons.cube;
  };

  // 处理点击事件
  const handleClick = () => {
    if (!disabled && onClick) {
      onClick();
    }
  };

  return (
    <IonCard 
      className={`stat-card stat-card-${color} ${onClick && !disabled ? 'stat-card-clickable' : ''} ${disabled ? 'stat-card-disabled' : ''}`}
      onClick={handleClick}
      style={onClick && !disabled ? { cursor: 'pointer' } : disabled ? { cursor: 'not-allowed', opacity: 0.5 } : {}}
    >
      <IonCardContent>
        <div className="stat-card-content">
          <div className="stat-icon">
            <IonIcon icon={getIcon(icon)} />
          </div>
          <div className="stat-info">
            <div className="stat-value">
              <span className="number">{animatedValue.toLocaleString()}</span>
              {unit && <span className="unit">{unit}</span>}
            </div>
            <IonText className="stat-title">
              <p>{title}</p>
            </IonText>
          </div>
        </div>
      </IonCardContent>
    </IonCard>
  );
};

export default StatCard;
