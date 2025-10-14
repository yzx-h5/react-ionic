import React, { useState } from 'react';
import { IonIcon, IonButton, IonReorderGroup, IonReorder } from '@ionic/react';
import type { ReorderEndCustomEvent } from '@ionic/react';
import { trashOutline, copyOutline, reorderTwoOutline } from 'ionicons/icons';
import { ComponentInstance, ComponentConfig } from '../types';
import { renderComponent } from '../config/componentRenderer';
import './Canvas.scss';

interface CanvasProps {
  components: ComponentInstance[];
  selectedComponent: ComponentInstance | null;
  onSelectComponent: (component: ComponentInstance | null) => void;
  onAddComponent: (configOrParentId: ComponentConfig | string, config?: ComponentConfig) => void;
  onUpdateComponent: (id: string, updates: Partial<ComponentInstance>) => void;
  onDeleteComponent: (id: string) => void;
  onDuplicateComponent: (id: string) => void;
  onMoveComponent: (dragIndex: number, hoverIndex: number) => void;
}

const Canvas: React.FC<CanvasProps> = ({
  components,
  selectedComponent,
  onSelectComponent,
  onAddComponent,
  onUpdateComponent,
  onDeleteComponent,
  onDuplicateComponent,
  onMoveComponent,
}) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // 处理从组件面板拖拽到画布
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    const data = e.dataTransfer.getData('component');
    
    // 只处理从组件面板拖入的新组件
    if (data) {
      try {
        const config: ComponentConfig = JSON.parse(data);
        onAddComponent(config);
      } catch (error) {
        console.error('Failed to add component:', error);
      }
    }
  };

  // 处理画布内组件重新排序
  const handleReorderEnd = (event: ReorderEndCustomEvent) => {
    // 检查事件是否来自 Canvas 的 IonReorderGroup（通过 data 属性标识）
    const target = event.target as HTMLElement;
    const reorderGroup = target.closest('ion-reorder-group');
    
    // 必须是 Canvas 的 ReorderGroup 才处理
    if (!reorderGroup || reorderGroup.getAttribute('data-canvas-reorder') !== 'true') {
      // 不是 Canvas 的 ReorderGroup，忽略此事件
      return;
    }
    
    const from = event.detail.from;
    const to = event.detail.to;
    
    if (from !== to && from < components.length && to < components.length) {
      onMoveComponent(from, to);
    }
    
    event.detail.complete();
  };

  return (
    <div
      className={`canvas-container ${isDraggingOver ? 'dragging-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="canvas-header">
        <h3>画布</h3>
        <div className="canvas-info">
          <span>{components.length} 个组件</span>
        </div>
      </div>

      <div className="canvas-content">
        {components.length === 0 ? (
          <div className="empty-canvas">
            <div className="empty-icon">🎨</div>
            <p>从左侧拖拽或点击组件到此处开始搭建页面</p>
          </div>
        ) : (
          <div className="components-wrapper">
            <IonReorderGroup 
              disabled={false} 
              onIonReorderEnd={handleReorderEnd}
              data-canvas-reorder="true"
            >
              {components.filter(c => c && c.id).map((component) => (
                <div
                  key={component.id}
                  className={`canvas-component ${
                    selectedComponent?.id === component.id ? 'selected' : ''
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectComponent(component);
                  }}
                >
                  <div className="component-toolbar">
                    <div className="component-label-group">
                      <IonReorder className="drag-handle">
                        <IonIcon icon={reorderTwoOutline} />
                      </IonReorder>
                      <span className="component-label">{component.type}</span>
                    </div>
                    <div className="toolbar-actions">
                      <IonButton
                        size="small"
                        fill="clear"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDuplicateComponent(component.id);
                        }}
                        title="复制组件"
                      >
                        <IonIcon slot="icon-only" icon={copyOutline} />
                      </IonButton>
                      <IonButton
                        size="small"
                        fill="clear"
                        color="danger"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteComponent(component.id);
                        }}
                        title="删除组件"
                      >
                        <IonIcon slot="icon-only" icon={trashOutline} />
                      </IonButton>
                    </div>
                  </div>
                  <div className="component-content">
                    {renderComponent(component, {
                      onAddComponent: (parentIdOrConfig: string | ComponentConfig, config?: ComponentConfig) => {
                        // 直接传递给父组件的 onAddComponent，支持嵌套组件添加
                        if (typeof parentIdOrConfig === 'string') {
                          // 嵌套组件添加：onAddComponent(parentId, config)
                          onAddComponent(parentIdOrConfig, config);
                        } else {
                          // 根级别添加：onAddComponent(config)
                          onAddComponent(parentIdOrConfig);
                        }
                      },
                      onUpdateComponent,
                      onDeleteComponent,
                      onDuplicateComponent,
                      onSelectComponent,
                      selectedComponent,
                    })}
                  </div>
                </div>
              ))}
            </IonReorderGroup>
          </div>
        )}
      </div>
    </div>
  );
};

export default Canvas;

