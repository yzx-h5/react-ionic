import React, { useState, useEffect } from 'react';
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
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonRange,
  IonRadioGroup,
  IonRadio,
  IonBadge,
  IonChip,
  IonProgressBar,
  IonSpinner,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonFab,
  IonFabButton,
  IonAlert,
  IonDatetime,
  IonModal,
  IonMenu,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent as IonContentComponent,
  IonButtons,
  IonMenuButton,
  IonReorder,
  IonReorderGroup,
  ItemReorderEventDetail,
  IonAccordion,
  IonAccordionGroup,
} from '@ionic/react';
import { ComponentInstance, ComponentConfig } from '../types';
import Avatar from '@/components/avatar';
import StatCard from '@/components/stat-card';
import WeatherCard from '@/components/weather-card';
import CalendarCard from '@/components/calendar-card';
import DropZone from '../components/DropZone';

interface RenderContext {
  parentId?: string;
  onAddComponent?: (parentId: string, config: ComponentConfig) => void;
  onUpdateComponent?: (id: string, updates: Partial<ComponentInstance>) => void;
  onDeleteComponent?: (id: string) => void;
  onDuplicateComponent?: (id: string) => void;
  onSelectComponent?: (component: ComponentInstance | null) => void;
  selectedComponent?: ComponentInstance | null;
}

// Alert 组件包装器
const AlertComponent: React.FC<{ props: any; style: any }> = ({ props, style }) => {
  const [showAlert, setShowAlert] = useState(false);
  
  return (
    <div style={{ padding: '16px', ...style }}>
      <IonButton expand="block" onClick={() => setShowAlert(true)}>
        {props.buttonText}
      </IonButton>
      <IonAlert
        isOpen={showAlert}
        header={props.header}
        message={props.message}
        mode={props.mode || 'ios'}
        buttons={Array.isArray(props.buttons) ? props.buttons.map((btn: string) => ({
          text: btn,
          handler: () => setShowAlert(false),
        })) : ['确定']}
        onDidDismiss={() => setShowAlert(false)}
      />
    </div>
  );
};

// DateTime 组件包装器
const DateTimeComponent: React.FC<{ props: any; style: any }> = ({ props, style }) => {
  const [showDateTime, setShowDateTime] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  
  return (
    <div style={style}>
      <IonItem button onClick={() => setShowDateTime(true)}>
        <IonLabel>{props.label}</IonLabel>
        <IonLabel slot="end" color="medium">
          {selectedDate ? new Date(selectedDate).toLocaleDateString() : '请选择'}
        </IonLabel>
      </IonItem>
      <IonModal 
        isOpen={showDateTime} 
        onDidDismiss={() => setShowDateTime(false)}
        mode={props.mode || 'ios'}
      >
        <IonHeader>
          <IonToolbar>
            <IonTitle>{props.label || '选择日期时间'}</IonTitle>
            <IonButtons slot="end">
              <IonButton onClick={() => setShowDateTime(false)}>确定</IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContentComponent>
          <IonDatetime
            presentation={props.presentation}
            preferWheel={props.preferWheel}
            mode={props.mode || 'ios'}
            onIonChange={(e) => setSelectedDate(e.detail.value as string)}
          />
        </IonContentComponent>
      </IonModal>
    </div>
  );
};

// Modal 组件包装器
const ModalComponent: React.FC<{ props: any; style: any }> = ({ props, style }) => {
  const [showModal, setShowModal] = useState(false);
  
  return (
    <div style={{ padding: '16px', ...style }}>
      <IonButton expand="block" onClick={() => setShowModal(true)}>
        {props.buttonText}
      </IonButton>
      <IonModal 
        isOpen={showModal} 
        onDidDismiss={() => setShowModal(false)}
        mode={props.mode || 'ios'}
      >
        <IonHeader>
          <IonToolbar>
            <IonTitle>{props.title}</IonTitle>
            <IonButtons slot="end">
              <IonButton onClick={() => setShowModal(false)}>关闭</IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContentComponent className="ion-padding">
          <p>{props.content}</p>
        </IonContentComponent>
      </IonModal>
    </div>
  );
};

// Menu 组件包装器
const MenuComponent: React.FC<{ props: any; style: any; componentId: string }> = ({ props, style, componentId }) => {
  const menuId = `menu-${componentId}`;
  
  return (
    <div style={{ padding: '16px', ...style }}>
      <IonMenu side={props.side} menuId={menuId} contentId={`main-content-${componentId}`}>
        <IonHeader>
          <IonToolbar color="primary">
            <IonTitle>菜单</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContentComponent>
          <IonList>
            {Array.isArray(props.menuItems) &&
              props.menuItems.map((item: string, index: number) => (
                <IonItem key={index} button>
                  <IonLabel>{item}</IonLabel>
                </IonItem>
              ))}
          </IonList>
        </IonContentComponent>
      </IonMenu>
      <div id={`main-content-${componentId}`}>
        <IonButton expand="block">
          <IonMenuButton menu={menuId} />
          {props.buttonText}
        </IonButton>
      </div>
    </div>
  );
};

// Accordion 组件包装器
const AccordionComponent: React.FC<{ props: any; style: any }> = ({ props, style }) => {
  const items = Array.isArray(props.items) ? props.items : [
    { header: '第一项', content: '这是第一项的内容' },
    { header: '第二项', content: '这是第二项的内容' },
  ];
  
  return (
    <div style={style}>
      <IonAccordionGroup 
        multiple={props.multiple}
        expand={props.expand}
        mode={props.mode || 'ios'}
      >
        {items.map((item: any, index: number) => (
          <IonAccordion key={index} value={`item-${index}`}>
            <IonItem slot="header" color="light">
              <IonLabel>{item.header || `项目 ${index + 1}`}</IonLabel>
            </IonItem>
            <div className="ion-padding" slot="content">
              {item.content || '暂无内容'}
            </div>
          </IonAccordion>
        ))}
      </IonAccordionGroup>
    </div>
  );
};

// ReorderGroup 组件包装器
const ReorderGroupComponent: React.FC<{ props: any; style: any }> = ({ props, style }) => {
  const [items, setItems] = useState<string[]>(Array.isArray(props.items) ? props.items : ['项目 1', '项目 2', '项目 3']);
  
  // 同步 props.items 的变化
  useEffect(() => {
    if (Array.isArray(props.items)) {
      setItems(props.items);
    }
  }, [props.items]);
  
  const handleReorder = (event: CustomEvent<ItemReorderEventDetail>) => {
    try {
      // 手动重排序数组
      const { from, to } = event.detail;
      const newItems = [...items];
      const itemToMove = newItems.splice(from, 1)[0];
      newItems.splice(to, 0, itemToMove);
      
      // 更新状态
      setItems(newItems);
      
      // 完成重排序动画
      event.detail.complete();
    } catch (error) {
      console.error('重排序失败:', error);
      // 确保完成事件，避免卡死
      event.detail.complete();
    }
  };
  
  return (
    <div 
      className="reorder-group-wrapper"
      style={{ ...style, isolation: 'isolate', position: 'relative' }}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      onDragOver={(e) => {
        // 阻止 DropZone 的 dragOver 事件
        e.stopPropagation();
      }}
      onDrop={(e) => {
        // 阻止 DropZone 的 drop 事件
        e.stopPropagation();
        e.preventDefault();
      }}
    >
      <IonList>
        <IonReorderGroup 
          disabled={props.disabled} 
          onIonItemReorder={(e) => {
            // 阻止事件继续传播到父级 IonReorderGroup
            e.stopPropagation();
            handleReorder(e);
          }}
        >
          {items.map((item, index) => (
            <IonItem key={`${item}-${index}`}>
              <IonLabel>{item}</IonLabel>
              <IonReorder slot="end" />
            </IonItem>
          ))}
        </IonReorderGroup>
      </IonList>
    </div>
  );
};

export const renderComponent = (
  component: ComponentInstance,
  context?: RenderContext
): React.ReactNode => {
  const { type, props, style, children = [] } = component;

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
              minHeight: '120px',
              ...style,
            }}
          >
            {context ? (
              <DropZone
                parentId={component.id}
                children={children}
                onAddComponent={context.onAddComponent!}
                onUpdateComponent={context.onUpdateComponent!}
                onDeleteComponent={context.onDeleteComponent!}
                onDuplicateComponent={context.onDuplicateComponent!}
                onSelectComponent={context.onSelectComponent!}
                selectedComponent={context.selectedComponent || null}
              />
            ) : (
              <div style={{ color: '#999', fontSize: '14px' }}>
                {children.length === 0 ? '容器 - 可以包含其他组件' : ''}
                {children.map((child) => (
                  <div key={child.id} style={{ marginBottom: '8px' }}>
                    {renderComponent(child, context)}
                  </div>
                ))}
              </div>
            )}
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
        const layoutMode = props.layoutMode || 'uniform';
        const gap = props.gap || 16;
        
        // 解析行配置
        let rowsLayout: number[] = [];
        if (layoutMode === 'custom') {
          // 自定义模式：解析 rowsConfig 字符串，如 "2,3,2"
          const configStr = props.rowsConfig || '2,2';
          rowsLayout = configStr.split(',').map((s: string) => {
            const num = parseInt(s.trim());
            return isNaN(num) || num < 1 ? 2 : num;
          }).filter((n: number) => n > 0);
          
          if (rowsLayout.length === 0) {
            rowsLayout = [2, 2]; // 默认值
          }
        } else {
          // 统一模式：所有行都有相同的列数
          const rows = props.rows || 2;
          const columns = props.columns || 2;
          rowsLayout = Array(rows).fill(columns);
        }
        
        const totalRows = rowsLayout.length;
        
        // 解析单元格宽度配置
        const cellWidthsConfig = props.cellWidths || '';
        const widthsPerRow: string[][] = cellWidthsConfig
          .split(';')
          .map((row: string) => 
            row.split(',').map((w: string) => w.trim()).filter((w: string) => w)
          );
        
        // 解析每行对齐方式配置
        const rowAlignsConfig = props.rowAligns || '';
        const rowAligns: string[] = rowAlignsConfig
          .split(',')
          .map((align: string) => align.trim())
          .filter((a: string) => a);
        
        // 为每一行创建独立的flex容器
        return (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: `${gap}px`,
              minHeight: `${totalRows * 120}px`,
              width: '100%',
              boxSizing: 'border-box',
              ...style,
            }}
          >
            {rowsLayout.map((colCount, rowIndex) => {
              const rowAlign = rowAligns[rowIndex] || 'left';
              const rowWidths = widthsPerRow[rowIndex] || [];
              
              // 计算 gap 占用的总宽度（列数-1）个gap
              const totalGapWidth = colCount > 1 ? (colCount - 1) * gap : 0;
              
              // 如果没有指定宽度，则平均分配（考虑 gap）
              let cellWidths: string[];
              if (rowWidths.length === colCount) {
                cellWidths = rowWidths;
              } else {
                // 使用 calc 来自动计算考虑 gap 的宽度
                const percentPerCell = 100 / colCount;
                const gapPerCell = totalGapWidth / colCount;
                cellWidths = Array(colCount).fill(`calc(${percentPerCell}% - ${gapPerCell}px)`);
              }
              
              // 生成该行的所有单元格
              const rowCells: React.ReactNode[] = [];
              for (let colIndex = 0; colIndex < colCount; colIndex++) {
                const cellKey = `${rowIndex}_${colIndex}`;
                const cellWidth = cellWidths[colIndex];
                
                // 根据 cellId 过滤子组件
                const cellChildren = children.filter((child) => {
                  if (child.cellId !== undefined) {
                    return child.cellId === cellKey;
                  }
                  return false;
                });
                
                rowCells.push(
                  <div
                    key={cellKey}
                    style={{
                      width: cellWidth,
                      minHeight: '100px',
                      flexShrink: 0,
                      boxSizing: 'border-box',
                    }}
                  >
                    {context ? (
                      <DropZone
                        parentId={`${component.id}_cell_${cellKey}`}
                        children={cellChildren}
                        onAddComponent={context.onAddComponent!}
                        onUpdateComponent={context.onUpdateComponent!}
                        onDeleteComponent={context.onDeleteComponent!}
                        onDuplicateComponent={context.onDuplicateComponent!}
                        onSelectComponent={context.onSelectComponent!}
                        selectedComponent={context.selectedComponent || null}
                      />
                    ) : (
                      <div
                        style={{
                          padding: '16px',
                          background: '#f5f5f5',
                          borderRadius: '8px',
                          minHeight: '100px',
                          height: '100%',
                          boxSizing: 'border-box',
                        }}
                      >
                        {cellChildren.length === 0 ? (
                          <div style={{ textAlign: 'center', color: '#999', fontSize: '12px' }}>
                            第{rowIndex + 1}行-{colIndex + 1}列
                            <br />
                            ({cellWidth})
                          </div>
                        ) : (
                          cellChildren.map((child) => (
                            <div key={child.id} style={{ marginBottom: '8px' }}>
                              {renderComponent(child, context)}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              }
              
              // 根据对齐方式确定 justifyContent
              let justifyContent = 'flex-start';
              if (rowAlign === 'center') {
                justifyContent = 'center';
              } else if (rowAlign === 'right') {
                justifyContent = 'flex-end';
              }
              
              return (
                <div
                  key={`row_${rowIndex}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    gap: `${gap}px`,
                    justifyContent,
                    minHeight: '120px',
                    width: '100%',
                    boxSizing: 'border-box',
                  }}
                >
                  {rowCells}
                </div>
              );
            })}
          </div>
        );

      case 'Input':
        return (
          <IonItem style={style}>
            <IonLabel position="stacked">{props.label}</IonLabel>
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

      case 'Textarea':
        return (
          <IonItem style={style}>
            <IonLabel position="stacked">{props.label}</IonLabel>
            <IonTextarea
              placeholder={props.placeholder}
              rows={props.rows}
              disabled={props.disabled}
              readonly={props.readonly}
            />
          </IonItem>
        );

      case 'Select':
        return (
          <IonItem style={style}>
            <IonLabel position="stacked">{props.label}</IonLabel>
            <IonSelect placeholder={props.placeholder} disabled={props.disabled}>
              {Array.isArray(props.options) &&
                props.options.map((option: string, index: number) => (
                  <IonSelectOption key={index} value={option}>
                    {option}
                  </IonSelectOption>
                ))}
            </IonSelect>
          </IonItem>
        );

      case 'Range':
        return (
          <IonItem style={style}>
            <IonLabel>{props.label}</IonLabel>
            <IonRange
              min={props.min}
              max={props.max}
              value={props.value}
              step={props.step}
              disabled={props.disabled}
              pin={true}
            />
          </IonItem>
        );

      case 'RadioGroup':
        return (
          <div style={{ padding: '12px', ...style }}>
            <IonLabel style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
              {props.label}
            </IonLabel>
            <IonRadioGroup value={props.value}>
              {Array.isArray(props.options) &&
                props.options.map((option: string, index: number) => (
                  <IonItem key={index} lines="none">
                    <IonLabel>{option}</IonLabel>
                    <IonRadio value={option} />
                  </IonItem>
                ))}
            </IonRadioGroup>
          </div>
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

      case 'Badge':
        return (
          <div style={{ 
            padding: '16px', 
            textAlign: 'center', 
            display: 'inline-block',
            minWidth: '60px',
            ...style 
          }}>
            <IonBadge 
              color={props.color}
              style={{
                padding: '6px 12px',
                borderRadius: '12px',
                fontSize: '14px',
              }}
            >
              {props.text}
            </IonBadge>
          </div>
        );

      case 'Chip':
        return (
          <div style={{ 
            padding: '16px', 
            textAlign: 'center',
            display: 'inline-block',
            ...style 
          }}>
            <IonChip 
              color={props.color} 
              outline={props.outline}
              style={{
                padding: '8px 16px',
                borderRadius: '16px',
                fontSize: '14px',
              }}
            >
              <IonLabel>{props.text}</IonLabel>
            </IonChip>
          </div>
        );

      case 'ProgressBar':
        return (
          <div style={{ padding: '16px', ...style }}>
            <IonProgressBar
              value={props.value}
              type={props.type}
              color={props.color}
            />
          </div>
        );

      case 'Spinner':
        return (
          <div style={{ padding: '16px', textAlign: 'center', ...style }}>
            <IonSpinner name={props.name} color={props.color} />
          </div>
        );

      case 'Searchbar':
        return (
          <div style={style}>
            <IonSearchbar
              placeholder={props.placeholder}
              showCancelButton={props.showCancelButton}
              animated={props.animated}
            />
          </div>
        );

      case 'Segment':
        return (
          <div style={{ padding: '8px', ...style }}>
            <IonSegment value={props.value}>
              {Array.isArray(props.options) &&
                props.options.map((option: string, index: number) => (
                  <IonSegmentButton key={index} value={option}>
                    <IonLabel>{option}</IonLabel>
                  </IonSegmentButton>
                ))}
            </IonSegment>
          </div>
        );

      case 'Fab':
        return (
          <div style={{ position: 'relative', height: '80px', ...style }}>
            <IonFab
              vertical={props.position.includes('top') ? 'top' : 'bottom'}
              horizontal={
                props.position.includes('left')
                  ? 'start'
                  : props.position.includes('right')
                  ? 'end'
                  : 'center'
              }
              style={{ position: 'absolute' }}
            >
              <IonFabButton color={props.color}>
                {props.text}
              </IonFabButton>
            </IonFab>
          </div>
        );

      case 'Avatar':
        return (
          <div style={{ textAlign: 'center', ...style }}>
            <Avatar 
              docId={props.docId || ''} 
              alt={props.alt || '用户头像'} 
              width={props.width || '64px'}
              height={props.height || '64px'}
              shape={props.shape || 'circle'}
            />
            {props.showName && (
              <div style={{ marginTop: '8px', fontSize: '14px' }}>{props.alt || '用户'}</div>
            )}
          </div>
        );

      case 'StatCard':
        return (
          <div style={style}>
            <StatCard
              title={props.title}
              value={props.value}
              color={props.color || 'primary'}
              icon={props.icon || 'statsChartOutline'}
              unit={props.unit || ''}
            />
          </div>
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
            <CalendarCard className={props.className || ''} />
          </div>
        );

      case 'Alert':
        return <AlertComponent props={props} style={style} />;

      case 'DateTime':
        return <DateTimeComponent props={props} style={style} />;

      case 'Modal':
        return <ModalComponent props={props} style={style} />;

      case 'Menu':
        return <MenuComponent props={props} style={style} componentId={component.id} />;

      case 'ReorderGroup':
        return <ReorderGroupComponent props={props} style={style} />;

      case 'Accordion':
        return <AccordionComponent props={props} style={style} />;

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

