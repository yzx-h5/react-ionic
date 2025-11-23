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
  IonDatetimeButton,
  IonModal,
  IonPopover,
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
import { ComponentInstance, ComponentConfig, ComponentEventTrigger } from '../types';
import { RenderContext } from '@/types/RenderContext';
import Avatar from '@/components/avatar';
import StatCard from '@/components/stat-card';
import WeatherCard from '@/components/weather-card';
import CalendarCard from '@/components/calendar-card';
import DropZone from '../components/DropZone';

const runComponentEvents = (component: ComponentInstance, trigger: ComponentEventTrigger, event?: any) => {
  const handlers = component.events?.filter((ev) => ev.type === trigger);
  if (!handlers?.length) return;

  handlers.forEach((handler) => {
    try {
      const fn = new Function(
        'component',
        'event',
        'emit',
        handler.code
      ) as (component: ComponentInstance, event: any, emit: (detail: any) => void) => void;
      fn(
        component,
        event,
        (detail: any) => window.dispatchEvent(new CustomEvent('lowcode:action', { detail }))
      );
    } catch (err) {
      console.error('组件事件执行失败', err);
    }
  });
};

const EventWrapper: React.FC<{ component: ComponentInstance; children: React.ReactNode }> = ({ component, children }) => {
  useEffect(() => {
    runComponentEvents(component, 'load');
  }, [component]);

  return (
    <div
      className={component.className}
      style={component.style}
      onClickCapture={(e) => runComponentEvents(component, 'click', e)}
      onChangeCapture={(e) => runComponentEvents(component, 'change', e)}
      data-component-id={component.id}
    >
      {children}
    </div>
  );
};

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

const DateTimeComponent: React.FC<{ props: any; style: any; componentId: string }> = ({ props, style, componentId }) => {
  const datetimeId = `datetime-${componentId}`;
  
  return (
    <div style={style}>
      <IonItem>
        <IonLabel>{props.label}</IonLabel>
        <IonDatetimeButton datetime={datetimeId} />
      </IonItem>
      <IonPopover 
        keepContentsMounted={true}
        style={{
          '--width': 'auto',
          '--max-width': '500px',
        }}
      >
        <IonDatetime
          id={datetimeId}
          presentation={props.presentation}
          preferWheel={props.preferWheel}
          mode={props.mode || 'ios'}
          showDefaultButtons={props.showDefaultButtons !== false}
          doneText={props.doneText || '确定'}
          cancelText={props.cancelText || '取消'}
        />
      </IonPopover>
    </div>
  );
};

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

const SwipeableSegmentComponent: React.FC<{ props: any; style: any }> = ({ props, style }) => {
  const segments = Array.isArray(props.segments) ? props.segments : [
    { value: 'tab1', label: '标签 1', content: '这是标签 1 的内容' },
    { value: 'tab2', label: '标签 2', content: '这是标签 2 的内容' },
    { value: 'tab3', label: '标签 3', content: '这是标签 3 的内容' },
  ];
  
  const [selectedSegment, setSelectedSegment] = useState(segments[0]?.value || 'tab1');
  
  const currentSegment = segments.find((seg: any) => seg.value === selectedSegment) || segments[0];
  
  return (
    <div style={style}>
      <IonSegment 
        value={selectedSegment}
        onIonChange={(e) => setSelectedSegment(e.detail.value as string)}
        color={props.color || undefined}
        swipeGesture={true}
      >
        {segments.map((segment: any) => (
          <IonSegmentButton key={segment.value} value={segment.value}>
            <IonLabel>{segment.label || segment.value}</IonLabel>
          </IonSegmentButton>
        ))}
      </IonSegment>
      
      <div className="ion-padding" style={{ minHeight: '100px', marginTop: '16px' }}>
        {currentSegment?.content || '暂无内容'}
      </div>
    </div>
  );
};

const ReorderGroupComponent: React.FC<{ props: any; style: any }> = ({ props, style }) => {
  const [items, setItems] = useState<string[]>(Array.isArray(props.items) ? props.items : ['项目 1', '项目 2', '项目 3']);
  
  useEffect(() => {
    if (Array.isArray(props.items)) {
      setItems(props.items);
    }
  }, [props.items]);
  
  const handleReorder = (event: CustomEvent<ItemReorderEventDetail>) => {
    try {
      const { from, to } = event.detail;
      const newItems = [...items];
      const itemToMove = newItems.splice(from, 1)[0];
      newItems.splice(to, 0, itemToMove);
      setItems(newItems);
      event.detail.complete();
    } catch (error) {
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
        e.stopPropagation();
      }}
      onDrop={(e) => {
        e.stopPropagation();
        e.preventDefault();
      }}
    >
      <IonList>
        <IonReorderGroup 
          disabled={props.disabled} 
          onIonItemReorder={(e) => {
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

function renderComponentInternal(
  component: ComponentInstance,
  context?: RenderContext
): React.ReactNode {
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

      case 'Grid': {
        const layoutSystem = props.layoutSystem || 'flex';
        const gridGap = props.gap || 16;
        const gridRows = props.rows || 2;
        const gridColumns = props.columns || 2;
        const cellsConfig = component.cellsConfig || [];

        const getCellConfig = (cellId: string) => cellsConfig.find((c) => c.id === cellId);

        const totalCells = gridRows * gridColumns;
        const gridCells: React.ReactNode[] = [];

        for (let i = 0; i < totalCells; i++) {
          const rowIndex = Math.floor(i / gridColumns);
          const colIndex = i % gridColumns;
          const cellKey = `${rowIndex}_${colIndex}`;

          const cellConfig = getCellConfig(cellKey);
          const cellProps = cellConfig?.props || {};

          const cellChildren = children.filter((child) => child.cellId === cellKey);

          let cellStyle: React.CSSProperties = {
            minHeight: cellProps.height || '100px',
            padding: cellProps.padding || '8px',
            backgroundColor: cellProps.backgroundColor || 'transparent',
            border: cellProps.border || '1px dashed #ddd',
            borderRadius: cellProps.borderRadius || '4px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: cellProps.justifyContent || 'flex-start',
            alignItems: cellProps.alignItems || 'stretch',
          };

          if (layoutSystem === 'grid') {
            if (cellProps.gridColumn) {
              cellStyle.gridColumn = cellProps.gridColumn;
            }
            if (cellProps.gridRow) {
              cellStyle.gridRow = cellProps.gridRow;
            }
          } else {
            if (cellProps.width) {
              cellStyle.width = cellProps.width;
            } else {
              cellStyle.width = `calc(${100 / gridColumns}% - ${(gridColumns - 1) * gridGap / gridColumns}px)`;
            }
            if (cellProps.flexGrow !== undefined) {
              cellStyle.flexGrow = cellProps.flexGrow;
            }
            if (cellProps.flexShrink !== undefined) {
              cellStyle.flexShrink = cellProps.flexShrink;
            }
            if (cellProps.flexBasis) {
              cellStyle.flexBasis = cellProps.flexBasis;
            }
          }

          if (cellConfig?.style) {
            cellStyle = { ...cellStyle, ...cellConfig.style };
          }

          gridCells.push(
            <div
              key={cellKey}
              style={cellStyle}
              data-cell-id={cellKey}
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
                <>
                  {cellChildren.length === 0 ? (
                    <div style={{ textAlign: 'center', color: '#999', fontSize: '12px', margin: 'auto' }}>
                      单元格 [{rowIndex + 1},{colIndex + 1}]
                    </div>
                  ) : (
                    cellChildren.map((child) => (
                      <div key={child.id} style={{ marginBottom: '8px' }}>
                        {renderComponent(child, context)}
                      </div>
                    ))
                  )}
                </>
              )}
            </div>
          );
        }

        let containerStyle: React.CSSProperties = {
          width: '100%',
          boxSizing: 'border-box',
          ...style,
        };

        if (layoutSystem === 'grid') {
          containerStyle.display = 'grid';
          containerStyle.gap = `${gridGap}px`;
          containerStyle.gridTemplateColumns = props.gridTemplateColumns || `repeat(${gridColumns}, 1fr)`;
          containerStyle.gridTemplateRows = props.gridTemplateRows || `repeat(${gridRows}, minmax(100px, auto))`;
          containerStyle.gridAutoFlow = props.gridAutoFlow || 'row';
        } else {
          containerStyle.display = 'flex';
          containerStyle.flexDirection = props.flexDirection || 'row';
          containerStyle.flexWrap = props.flexWrap || 'wrap';
          containerStyle.gap = `${gridGap}px`;
          containerStyle.justifyContent = props.justifyContent || 'flex-start';
          containerStyle.alignItems = props.alignItems || 'stretch';
          containerStyle.alignContent = props.alignContent || 'flex-start';
        }

        return (
          <div style={containerStyle}>
            {gridCells}
          </div>
        );
      }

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
            <IonSegment 
              value={props.value}
              scrollable={props.scrollable}
              disabled={props.disabled}
              swipeGesture={props.swipeGesture}
              selectOnFocus={props.selectOnFocus}
              color={props.color || undefined}
            >
              {Array.isArray(props.options) &&
                props.options.map((option: string, index: number) => (
                  <IonSegmentButton key={index} value={option}>
                    <IonLabel>{option}</IonLabel>
                  </IonSegmentButton>
                ))}
            </IonSegment>
          </div>
        );

      case 'SwipeableSegment':
        return <SwipeableSegmentComponent props={props} style={style} />;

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
        return <DateTimeComponent props={props} style={style} componentId={component.id} />;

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
}

export const renderComponent = (
  component: ComponentInstance,
  context?: RenderContext
): React.ReactNode => {
  return (
    <EventWrapper component={component}>
      {renderComponentInternal(component, context)}
    </EventWrapper>
  );
};
