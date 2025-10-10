import React from 'react';
import {
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonCheckbox,
  IonToggle,
} from '@ionic/react';
import { ComponentInstance } from '../types';
import Avatar from '@/components/avatar';
import StatCard from '@/components/stat-card';
import WeatherCard from '@/components/weather-card';
import CalendarCard from '@/components/calendar-card';

export const renderComponent = (component: ComponentInstance): React.ReactNode => {
  const { type, props, style } = component;

  try {
    switch (type) {
      case 'Text':
        return (
          <div
            style={{
              fontSize: `${props.fontSize}px`,
              color: props.color,
              fontWeight: props.fontWeight,
              textAlign: props.textAlign,
              ...style,
            }}
          >
            {props.text}
          </div>
        );

      case 'Button':
        return (
          <IonButton
            color={props.color}
            fill={props.fill}
            expand={props.expand}
            disabled={props.disabled}
            style={style}
          >
            {props.text}
          </IonButton>
        );

      case 'Image':
        return (
          <img
            src={props.src}
            alt={props.alt}
            style={{
              width: props.width,
              height: props.height,
              objectFit: 'cover',
              ...style,
            }}
          />
        );

      case 'Container':
        return (
          <div
            style={{
              padding: `${props.padding}px`,
              background: props.background,
              borderRadius: `${props.borderRadius}px`,
              border: `${props.borderWidth}px solid ${props.borderColor}`,
              ...style,
            }}
          >
            <p style={{ margin: 0, color: '#999' }}>容器 - 可以包含其他组件</p>
          </div>
        );

      case 'Card':
        return (
          <IonCard style={style}>
            <IonCardHeader>
              <IonCardTitle>{props.title}</IonCardTitle>
              {props.subtitle && <IonCardSubtitle>{props.subtitle}</IonCardSubtitle>}
            </IonCardHeader>
            <IonCardContent>{props.content}</IonCardContent>
          </IonCard>
        );

      case 'Grid':
        return (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${props.columns}, 1fr)`,
              gap: `${props.gap}px`,
              ...style,
            }}
          >
            {Array.from({ length: props.columns }).map((_, i) => (
              <div
                key={i}
                style={{
                  padding: '16px',
                  background: '#f5f5f5',
                  borderRadius: '8px',
                  textAlign: 'center',
                }}
              >
                网格 {i + 1}
              </div>
            ))}
          </div>
        );

      case 'Input':
        return (
          <IonItem style={style}>
            <IonLabel position="floating">{props.label}</IonLabel>
            <IonInput
              type={props.type}
              placeholder={props.placeholder}
              disabled={props.disabled}
              readonly={props.readonly}
            />
          </IonItem>
        );

      case 'Checkbox':
        return (
          <IonItem style={style}>
            <IonLabel>{props.label}</IonLabel>
            <IonCheckbox checked={props.checked} disabled={props.disabled} />
          </IonItem>
        );

      case 'Toggle':
        return (
          <IonItem style={style}>
            <IonLabel>{props.label}</IonLabel>
            <IonToggle checked={props.checked} disabled={props.disabled} />
          </IonItem>
        );

      case 'List':
        return (
          <IonList style={style}>
            {Array.isArray(props.items) &&
              props.items.map((item: string, index: number) => (
                <IonItem key={index}>
                  <IonLabel>{item}</IonLabel>
                </IonItem>
              ))}
          </IonList>
        );

      case 'Avatar':
        return (
          <div style={{ textAlign: 'center', ...style }}>
            <Avatar name={props.name} size={props.size} />
            {props.showName && (
              <div style={{ marginTop: '8px', fontSize: '14px' }}>{props.name}</div>
            )}
          </div>
        );

      case 'StatCard':
        return (
          <StatCard
            title={props.title}
            value={props.value}
            change={props.change}
            trend={props.trend}
            style={style}
          />
        );

      case 'WeatherCard':
        return (
          <div style={style}>
            <WeatherCard />
          </div>
        );

      case 'CalendarCard':
        return (
          <div style={style}>
            <CalendarCard showLunar={props.showLunar} />
          </div>
        );

      default:
        return (
          <div
            style={{
              padding: '16px',
              background: '#f0f0f0',
              borderRadius: '8px',
              color: '#999',
              ...style,
            }}
          >
            未知组件类型: {type}
          </div>
        );
    }
  } catch (error) {
    return (
      <div
        style={{
          padding: '16px',
          background: '#ffebee',
          borderRadius: '8px',
          color: '#c62828',
          ...style,
        }}
      >
        组件渲染错误: {type}
      </div>
    );
  }
};

