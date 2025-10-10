import React from 'react';
import {
  IonInput,
  IonTextarea,
  IonToggle,
  IonSelect,
  IonSelectOption,
  IonItem,
  IonLabel,
  IonButton,
} from '@ionic/react';
import { ComponentInstance, PropSchema } from '../types';
import { componentRegistry } from '../config/componentRegistry';
import './PropertyPanel.scss';

interface PropertyPanelProps {
  selectedComponent: ComponentInstance | null;
  onUpdateComponent: (id: string, updates: Partial<ComponentInstance>) => void;
}

const PropertyPanel: React.FC<PropertyPanelProps> = ({
  selectedComponent,
  onUpdateComponent,
}) => {
  if (!selectedComponent) {
    return (
      <div className="property-panel">
        <div className="panel-header">
          <h3>属性配置</h3>
        </div>
        <div className="empty-state">
          <div className="empty-icon">⚙️</div>
          <p>请从画布中选择一个组件</p>
        </div>
      </div>
    );
  }

  const config = componentRegistry.find((c) => c.type === selectedComponent.type);
  if (!config) return null;

  const handlePropChange = (propName: string, value: any) => {
    onUpdateComponent(selectedComponent.id, {
      props: {
        ...selectedComponent.props,
        [propName]: value,
      },
    });
  };

  const handleStyleChange = (styleName: string, value: any) => {
    onUpdateComponent(selectedComponent.id, {
      style: {
        ...selectedComponent.style,
        [styleName]: value,
      },
    });
  };

  const renderPropEditor = (schema: PropSchema) => {
    const value = selectedComponent.props[schema.name] ?? schema.defaultValue;

    switch (schema.type) {
      case 'string':
        return (
          <IonItem key={schema.name}>
            <IonLabel position="stacked">{schema.label}</IonLabel>
            <IonInput
              value={value}
              onIonChange={(e) => handlePropChange(schema.name, e.detail.value || '')}
              placeholder={`请输入${schema.label}`}
            />
          </IonItem>
        );

      case 'number':
        return (
          <IonItem key={schema.name}>
            <IonLabel position="stacked">{schema.label}</IonLabel>
            <IonInput
              type="number"
              value={value}
              onIonChange={(e) => handlePropChange(schema.name, e.detail.value ? Number(e.detail.value) : 0)}
              placeholder={`请输入${schema.label}`}
            />
          </IonItem>
        );

      case 'boolean':
        return (
          <IonItem key={schema.name}>
            <IonLabel>{schema.label}</IonLabel>
            <IonToggle
              checked={value}
              onIonChange={(e) => handlePropChange(schema.name, e.detail.checked)}
            />
          </IonItem>
        );

      case 'color':
        return (
          <IonItem key={schema.name}>
            <IonLabel position="stacked">{schema.label}</IonLabel>
            <input
              type="color"
              value={value || '#000000'}
              onChange={(e) => handlePropChange(schema.name, e.target.value)}
              className="color-input"
            />
          </IonItem>
        );

      case 'select':
        return (
          <IonItem key={schema.name}>
            <IonLabel position="stacked">{schema.label}</IonLabel>
            <IonSelect
              value={value}
              onIonChange={(e) => handlePropChange(schema.name, e.detail.value)}
            >
              {schema.options?.map((opt) => (
                <IonSelectOption key={opt.value} value={opt.value}>
                  {opt.label}
                </IonSelectOption>
              ))}
            </IonSelect>
          </IonItem>
        );

      case 'textarea':
        return (
          <IonItem key={schema.name}>
            <IonLabel position="stacked">{schema.label}</IonLabel>
            <IonTextarea
              value={value}
              onIonChange={(e) => handlePropChange(schema.name, e.detail.value || '')}
              placeholder={`请输入${schema.label}`}
              rows={4}
            />
          </IonItem>
        );

      default:
        return null;
    }
  };

  // 常用样式配置
  const commonStyles = [
    { name: 'marginTop', label: '上边距', type: 'number' },
    { name: 'marginBottom', label: '下边距', type: 'number' },
    { name: 'marginLeft', label: '左边距', type: 'number' },
    { name: 'marginRight', label: '右边距', type: 'number' },
    { name: 'paddingTop', label: '内边距上', type: 'number' },
    { name: 'paddingBottom', label: '内边距下', type: 'number' },
    { name: 'paddingLeft', label: '内边距左', type: 'number' },
    { name: 'paddingRight', label: '内边距右', type: 'number' },
    { name: 'backgroundColor', label: '背景色', type: 'color' },
    { name: 'borderRadius', label: '圆角', type: 'number' },
  ];

  return (
    <div className="property-panel">
      <div className="panel-header">
        <h3>属性配置</h3>
        <div className="component-info">
          <span className="component-type">{selectedComponent.type}</span>
          <span className="component-id">{selectedComponent.id}</span>
        </div>
      </div>

      <div className="panel-content">
        <div className="section">
          <h4 className="section-title">组件属性</h4>
          <div className="prop-list">
            {config.propsSchema.map((schema) => renderPropEditor(schema))}
          </div>
        </div>

        <div className="section">
          <h4 className="section-title">样式配置</h4>
          <div className="prop-list">
            {commonStyles.map((style) => (
              <IonItem key={style.name}>
                <IonLabel position="stacked">{style.label}</IonLabel>
                {style.type === 'number' ? (
                  <IonInput
                    type="number"
                    value={(selectedComponent.style as any)?.[style.name]?.replace('px', '') || ''}
                    onIonChange={(e) => handleStyleChange(style.name, e.detail.value ? `${e.detail.value}px` : undefined)}
                    placeholder="0"
                  />
                ) : (
                  <input
                    type="color"
                    value={(selectedComponent.style as any)?.[style.name] || '#ffffff'}
                    onChange={(e) => handleStyleChange(style.name, e.target.value)}
                    className="color-input"
                  />
                )}
              </IonItem>
            ))}
          </div>
        </div>

        <div className="section">
          <h4 className="section-title">组件ID</h4>
          <IonItem>
            <IonLabel position="stacked">组件标识</IonLabel>
            <IonInput value={selectedComponent.id} readonly />
          </IonItem>
        </div>
      </div>
    </div>
  );
};

export default PropertyPanel;

