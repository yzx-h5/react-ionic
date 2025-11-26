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
  IonAccordion,
  IonAccordionGroup,
  IonNote,
} from '@ionic/react';
import { ComponentInstance, PropSchema, GridCellConfig, ComponentEventTrigger, ComponentEvent } from '../../types';
import { componentRegistry } from '../../config/componentRegistry';
import './index.scss';

interface PropertyPanelProps {
  selectedComponent: ComponentInstance | null;
  onUpdateComponent: (id: string, updates: Partial<ComponentInstance>) => void;
}

const eventTypes: ComponentEventTrigger[] = ['click', 'change', 'load'];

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
    const existingCell = cellsConfig.find((c) => c.id === cellId);

    if (existingCell) {
      const updatedCells = cellsConfig.map((c) =>
        c.id === cellId ? { ...c, props: { ...c.props, [propName]: value } } : c
      );
      onUpdateComponent(selectedComponent.id, {
        cellsConfig: updatedCells,
      });
    } else {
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

  const handleEventChange = (index: number, patch: Partial<ComponentEvent>) => {
    const events = selectedComponent.events || [];
    const next = [...events];
    next[index] = { ...(next[index] || { type: 'click', code: '' }), ...patch };
    onUpdateComponent(selectedComponent.id, { events: next });
  };

  const addEvent = () => {
    const events = selectedComponent.events || [];
    onUpdateComponent(selectedComponent.id, {
      events: [...events, { type: 'click', code: '' }],
    });
  };

  const removeEvent = (index: number) => {
    const events = selectedComponent.events || [];
    const next = events.filter((_, i) => i !== index);
    onUpdateComponent(selectedComponent.id, { events: next });
  };

  const renderPropEditor = (schema: PropSchema) => {
    const value = selectedComponent.props[schema.name] ?? schema.defaultValue;

    switch (schema.type) {
      case 'string':
        return (
          <IonItem key={ schema.name }>
            <IonLabel position="stacked">{ schema.label }</IonLabel>
            <IonInput
              value={ value }
              onIonChange={ (e) => handlePropChange(schema.name, e.detail.value || '') }
              placeholder={ `请输入${schema.label}` }
            />
          </IonItem>
        );

      case 'number':
        return (
          <IonItem key={ schema.name }>
            <IonLabel position="stacked">{ schema.label }</IonLabel>
            <IonInput
              type="number"
              value={ value }
              onIonChange={ (e) =>
                handlePropChange(schema.name, e.detail.value ? Number(e.detail.value) : 0)
              }
              placeholder={ `请输入${schema.label}` }
            />
          </IonItem>
        );

      case 'boolean':
        return (
          <IonItem key={ schema.name }>
            <IonLabel>{ schema.label }</IonLabel>
            <IonToggle
              checked={ value }
              onIonChange={ (e) => handlePropChange(schema.name, e.detail.checked) }
            />
          </IonItem>
        );

      case 'color':
        return (
          <IonItem key={ schema.name }>
            <IonLabel position="stacked">{ schema.label }</IonLabel>
            <input
              type="color"
              value={ value || '#000000' }
              onChange={ (e) => handlePropChange(schema.name, e.target.value) }
              className="color-input"
            />
          </IonItem>
        );

      case 'select':
        return (
          <IonItem key={ schema.name }>
            <IonLabel position="stacked">{ schema.label }</IonLabel>
            <IonSelect
              value={ value }
              onIonChange={ (e) => handlePropChange(schema.name, e.detail.value) }
            >
              { schema.options?.map((opt) => (
                <IonSelectOption key={ opt.value } value={ opt.value }>
                  { opt.label }
                </IonSelectOption>
              )) }
            </IonSelect>
          </IonItem>
        );

      case 'textarea':
        return (
          <IonItem key={ schema.name }>
            <IonLabel position="stacked">{ schema.label }</IonLabel>
            <IonTextarea
              value={ value }
              onIonChange={ (e) => handlePropChange(schema.name, e.detail.value || '') }
              placeholder={ `请输入${schema.label}` }
              rows={ 4 }
            />
          </IonItem>
        );

      default:
        return null;
    }
  };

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

  const renderGridCellsConfig = () => {
    if (selectedComponent.type !== 'Grid') return null;

    const rows = selectedComponent.props.rows || 2;
    const columns = selectedComponent.props.columns || 2;
    const layoutSystem = selectedComponent.props.layoutSystem || 'flex';
    const cellsConfig = selectedComponent.cellsConfig || [];

    const getCellConfig = (cellId: string): GridCellConfig | undefined => {
      return cellsConfig.find((c) => c.id === cellId);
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
          { cells.map((cell) => (
            <IonAccordion key={ cell.id } value={ cell.id }>
              <IonItem slot="header">
                <IonLabel>单元格[{ cell.row + 1 }, { cell.col + 1 }]</IonLabel>
              </IonItem>
              <div slot="content" className="cell-config-content">
                <IonItem>
                  <IonLabel position="stacked">宽度</IonLabel>
                  <IonInput
                    value={ getCellValue(cell.id, 'width') }
                    onIonChange={ (e) => handleCellConfigChange(cell.id, 'width', e.detail.value || '') }
                    placeholder={ layoutSystem === 'flex' ? '如：100px, 50%, auto' : '如：1fr, 2fr, auto' }
                  />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">高度</IonLabel>
                  <IonInput
                    value={ getCellValue(cell.id, 'height') }
                    onIonChange={ (e) => handleCellConfigChange(cell.id, 'height', e.detail.value || '') }
                    placeholder="如：100px, auto"
                  />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">内边距</IonLabel>
                  <IonInput
                    value={ getCellValue(cell.id, 'padding', '8px') }
                    onIonChange={ (e) => handleCellConfigChange(cell.id, 'padding', e.detail.value || '8px') }
                    placeholder="如：8px, 10px 20px"
                  />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">背景色</IonLabel>
                  <input
                    type="color"
                    value={ getCellValue(cell.id, 'backgroundColor', '#ffffff') }
                    onChange={ (e) => handleCellConfigChange(cell.id, 'backgroundColor', e.target.value) }
                    className="color-input"
                  />
                </IonItem>
              </div>
            </IonAccordion>
          )) }
        </IonAccordionGroup>
      </div>
    );
  };

  const events = selectedComponent.events || [];

  return (
    <div className="property-panel">
      <div className="panel-header">
        <h3>属性配置</h3>
        <div className="component-type">{ config.label || selectedComponent.type }</div>
      </div>

      <div className="panel-content">
        <div className="section">
          <h4 className="section-title">通用</h4>
          <IonItem>
            <IonLabel position="stacked">className</IonLabel>
            <IonInput
              value={ selectedComponent.className || '' }
              onIonChange={ (e) => onUpdateComponent(selectedComponent.id, { className: e.detail.value || '' }) }
              placeholder="自定义类名，可用空格分隔多个"
            />
          </IonItem>
          <IonItem>
            <IonLabel position="stacked">自定义 CSS</IonLabel>
            <IonTextarea
              value={ selectedComponent.customCss || '' }
              onIonChange={ (e) => onUpdateComponent(selectedComponent.id, { customCss: e.detail.value || '' }) }
              autoGrow
              rows={ 4 }
              placeholder=".my-card { border: 1px solid #eee; }"
            />
          </IonItem>
        </div>

        <div className="section">
          <h4 className="section-title">组件属性</h4>
          { config.propsSchema.map(renderPropEditor) }
        </div>

        <div className="section">
          <h4 className="section-title">常用样式</h4>
          { commonStyles.map((style) => (
            <IonItem key={ style.name }>
              <IonLabel position="stacked">{ style.label }</IonLabel>
              { style.type === 'color' ? (
                <input
                  type="color"
                  value={ (selectedComponent.style as any)?.[style.name] || '#ffffff' }
                  onChange={ (e) => handleStyleChange(style.name, e.target.value) }
                  className="color-input"
                />
              ) : (
                <IonInput
                  type="number"
                  value={ (selectedComponent.style as any)?.[style.name] || '' }
                  onIonChange={ (e) =>
                    handleStyleChange(style.name, e.detail.value ? Number(e.detail.value) : undefined)
                  }
                  placeholder="请输入数值"
                />
              ) }
            </IonItem>
          )) }
        </div>

        { renderGridCellsConfig() }

        <div className="section">
          <h4 className="section-title">事件</h4>
          { events.length === 0 && <IonNote color="medium">尚未添加事件</IonNote> }
          { events.map((ev, index) => (
            <div className="event-item" key={ `${ev.type}-${index}` }>
              <IonItem>
                <IonLabel position="stacked">触发类型</IonLabel>
                <IonSelect
                  value={ ev.type }
                  onIonChange={ (e) => handleEventChange(index, { type: e.detail.value as ComponentEventTrigger }) }
                >
                  { eventTypes.map((type) => (
                    <IonSelectOption key={ type } value={ type }>
                      { type }
                    </IonSelectOption>
                  )) }
                </IonSelect>
              </IonItem>
              <IonItem>
                <IonLabel position="stacked">处理代码</IonLabel>
                <IonTextarea
                  autoGrow
                  rows={ 3 }
                  value={ ev.code }
                  placeholder="可用 component、event、emit(detail) 变量"
                  onIonChange={ (e) => handleEventChange(index, { code: e.detail.value || '' }) }
                />
              </IonItem>
              <div className="event-actions">
                <IonButton size="small" color="danger" fill="outline" onClick={ () => removeEvent(index) }>
                  删除事件
                </IonButton>
              </div>
            </div>
          )) }
          <IonButton expand="block" size="small" onClick={ addEvent }>
            新增事件
          </IonButton>
          <IonNote color="medium">
            触发支持 click / change / load，代码将在运行时执行；emit(detail) 会派发 window 上的 CustomEvent('lowcode:action', detail)。
          </IonNote>
        </div>
      </div>
    </div>
  );
};

export default PropertyPanel;
