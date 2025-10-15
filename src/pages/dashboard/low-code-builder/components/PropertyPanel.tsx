import React, { useState } from 'react';
import {
  IonInput,
  IonTextarea,
  IonToggle,
  IonSelect,
  IonSelectOption,
  IonItem,
  IonLabel,
  IonButton,
  IonAccordion,
  IonAccordionGroup,
} from '@ionic/react';
import { ComponentInstance, PropSchema, GridCellConfig } from '../types';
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

  const handleCellConfigChange = (cellId: string, propName: string, value: any) => {
    const cellsConfig = selectedComponent.cellsConfig || [];
    const existingCell = cellsConfig.find(c => c.id === cellId);
    
    if (existingCell) {
      // 更新现有单元格配置
      const updatedCells = cellsConfig.map(c => 
        c.id === cellId 
          ? { ...c, props: { ...c.props, [propName]: value } }
          : c
      );
      onUpdateComponent(selectedComponent.id, {
        cellsConfig: updatedCells,
      });
    } else {
      // 添加新单元格配置
      onUpdateComponent(selectedComponent.id, {
        cellsConfig: [
          ...cellsConfig,
          {
            id: cellId,
            props: { [propName]: value },
          },
        ],
      });
    }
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

  // 渲染网格单元格配置
  const renderGridCellsConfig = () => {
    if (selectedComponent.type !== 'Grid') return null;

    const rows = selectedComponent.props.rows || 2;
    const columns = selectedComponent.props.columns || 2;
    const layoutSystem = selectedComponent.props.layoutSystem || 'flex';
    const cellsConfig = selectedComponent.cellsConfig || [];

    const getCellConfig = (cellId: string): GridCellConfig | undefined => {
      return cellsConfig.find(c => c.id === cellId);
    };

    const getCellValue = (cellId: string, propName: string, defaultValue: any = '') => {
      const config = getCellConfig(cellId);
      if (!config?.props) return defaultValue;
      return config.props[propName] ?? defaultValue;
    };

    const cells = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const cellId = `${row}_${col}`;
        cells.push({ id: cellId, row, col });
      }
    }

    return (
      <div className="section">
        <h4 className="section-title">单元格配置</h4>
        <IonAccordionGroup>
          {cells.map(cell => (
            <IonAccordion key={cell.id} value={cell.id}>
              <IonItem slot="header">
                <IonLabel>单元格 [{cell.row + 1}, {cell.col + 1}]</IonLabel>
              </IonItem>
              <div slot="content" className="cell-config-content">
                {/* 通用属性 */}
                <IonItem>
                  <IonLabel position="stacked">宽度</IonLabel>
                  <IonInput
                    value={getCellValue(cell.id, 'width')}
                    onIonChange={(e) => handleCellConfigChange(cell.id, 'width', e.detail.value || '')}
                    placeholder={layoutSystem === 'flex' ? '如：100px, 50%, auto' : '如：1fr, 2fr, auto'}
                  />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">高度</IonLabel>
                  <IonInput
                    value={getCellValue(cell.id, 'height')}
                    onIonChange={(e) => handleCellConfigChange(cell.id, 'height', e.detail.value || '')}
                    placeholder="如：100px, auto"
                  />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">内边距</IonLabel>
                  <IonInput
                    value={getCellValue(cell.id, 'padding', '8px')}
                    onIonChange={(e) => handleCellConfigChange(cell.id, 'padding', e.detail.value || '8px')}
                    placeholder="如：8px, 10px 20px"
                  />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">背景色</IonLabel>
                  <input
                    type="color"
                    value={getCellValue(cell.id, 'backgroundColor', '#ffffff')}
                    onChange={(e) => handleCellConfigChange(cell.id, 'backgroundColor', e.target.value)}
                    className="color-input"
                  />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">边框</IonLabel>
                  <IonInput
                    value={getCellValue(cell.id, 'border', '1px dashed #ddd')}
                    onIonChange={(e) => handleCellConfigChange(cell.id, 'border', e.detail.value || '')}
                    placeholder="如：1px solid #ccc"
                  />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">圆角</IonLabel>
                  <IonInput
                    value={getCellValue(cell.id, 'borderRadius', '4px')}
                    onIonChange={(e) => handleCellConfigChange(cell.id, 'borderRadius', e.detail.value || '')}
                    placeholder="如：4px"
                  />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">水平对齐</IonLabel>
                  <IonSelect
                    value={getCellValue(cell.id, 'justifyContent', 'flex-start')}
                    onIonChange={(e) => handleCellConfigChange(cell.id, 'justifyContent', e.detail.value)}
                  >
                    <IonSelectOption value="flex-start">起点</IonSelectOption>
                    <IonSelectOption value="center">居中</IonSelectOption>
                    <IonSelectOption value="flex-end">终点</IonSelectOption>
                    <IonSelectOption value="space-between">两端</IonSelectOption>
                    <IonSelectOption value="space-around">环绕</IonSelectOption>
                  </IonSelect>
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">垂直对齐</IonLabel>
                  <IonSelect
                    value={getCellValue(cell.id, 'alignItems', 'stretch')}
                    onIonChange={(e) => handleCellConfigChange(cell.id, 'alignItems', e.detail.value)}
                  >
                    <IonSelectOption value="stretch">拉伸</IonSelectOption>
                    <IonSelectOption value="flex-start">起点</IonSelectOption>
                    <IonSelectOption value="center">居中</IonSelectOption>
                    <IonSelectOption value="flex-end">终点</IonSelectOption>
                  </IonSelect>
                </IonItem>

                {/* Grid 布局特有属性 */}
                {layoutSystem === 'grid' && (
                  <>
                    <IonItem>
                      <IonLabel position="stacked">Grid 列跨度</IonLabel>
                      <IonInput
                        value={getCellValue(cell.id, 'gridColumn')}
                        onIonChange={(e) => handleCellConfigChange(cell.id, 'gridColumn', e.detail.value || '')}
                        placeholder="如：1 / 3, span 2"
                      />
                    </IonItem>
                    <IonItem>
                      <IonLabel position="stacked">Grid 行跨度</IonLabel>
                      <IonInput
                        value={getCellValue(cell.id, 'gridRow')}
                        onIonChange={(e) => handleCellConfigChange(cell.id, 'gridRow', e.detail.value || '')}
                        placeholder="如：1 / 3, span 2"
                      />
                    </IonItem>
                  </>
                )}

                {/* Flex 布局特有属性 */}
                {layoutSystem === 'flex' && (
                  <>
                    <IonItem>
                      <IonLabel position="stacked">Flex 增长</IonLabel>
                      <IonInput
                        type="number"
                        value={getCellValue(cell.id, 'flexGrow', 0)}
                        onIonChange={(e) => handleCellConfigChange(cell.id, 'flexGrow', e.detail.value ? Number(e.detail.value) : 0)}
                        placeholder="0"
                      />
                    </IonItem>
                    <IonItem>
                      <IonLabel position="stacked">Flex 收缩</IonLabel>
                      <IonInput
                        type="number"
                        value={getCellValue(cell.id, 'flexShrink', 1)}
                        onIonChange={(e) => handleCellConfigChange(cell.id, 'flexShrink', e.detail.value ? Number(e.detail.value) : 1)}
                        placeholder="1"
                      />
                    </IonItem>
                    <IonItem>
                      <IonLabel position="stacked">Flex 基准</IonLabel>
                      <IonInput
                        value={getCellValue(cell.id, 'flexBasis')}
                        onIonChange={(e) => handleCellConfigChange(cell.id, 'flexBasis', e.detail.value || '')}
                        placeholder="如：auto, 200px, 50%"
                      />
                    </IonItem>
                  </>
                )}
              </div>
            </IonAccordion>
          ))}
        </IonAccordionGroup>
      </div>
    );
  };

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

        {/* 网格单元格配置 */}
        {renderGridCellsConfig()}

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
            <IonInput value={selectedComponent.id} readonly />
          </IonItem>
        </div>
      </div>
    </div>
  );
};

export default PropertyPanel;

