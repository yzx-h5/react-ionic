import React, { useState } from 'react';
import { IonIcon, IonButton } from '@ionic/react';
import { trashOutline, copyOutline, addOutline } from 'ionicons/icons';
import { ComponentInstance, ComponentConfig } from '../types';
import { renderComponent } from '../config/componentRenderer';
import './DropZone.scss';

interface DropZoneProps {
  parentId: string;
  children: ComponentInstance[];
  onAddComponent: (parentId: string, config: ComponentConfig) => void;
  onUpdateComponent: (id: string, updates: Partial<ComponentInstance>) => void;
  onDeleteComponent: (id: string) => void;
  onDuplicateComponent: (id: string) => void;
  onSelectComponent: (component: ComponentInstance | null) => void;
  selectedComponent: ComponentInstance | null;
}

const DropZone: React.FC<DropZoneProps> = ({
  parentId,
  children,
  onAddComponent,
  onUpdateComponent,
  onDeleteComponent,
  onDuplicateComponent,
  onSelectComponent,
  selectedComponent,
}) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    // 检查是否有组件数据，如果没有说明可能是 Ionic reorder 事件
    const hasComponentData = e.dataTransfer.types.includes('component');
    if (!hasComponentData) {
      return; // 忽略 Ionic reorder 的拖动
    }
    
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
    if (data) {
      try {
        const config: ComponentConfig = JSON.parse(data);
        onAddComponent(parentId, config);
      } catch (error) {
        console.error('Failed to add component:', error);
      }
    }
  };

  return (
    <div
      className={`drop-zone ${isDraggingOver ? 'dragging-over' : ''} ${
        children.length === 0 ? 'empty' : ''
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {children.length === 0 ? (
        <div className="drop-zone-placeholder">
          <IonIcon icon={addOutline} />
          <span>拖拽组件到此处</span>
        </div>
      ) : (
        <div className="drop-zone-children">
          {children.map((child) => (
            <div
              key={child.id}
              className={`drop-zone-child ${
                selectedComponent?.id === child.id ? 'selected' : ''
              }`}
              onClick={(e) => {
                e.stopPropagation();
                onSelectComponent(child);
              }}
            >
              <div className="child-toolbar">
                <span className="child-label">{child.type}</span>
                <div className="toolbar-actions">
                  <IonButton
                    size="small"
                    fill="clear"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicateComponent(child.id);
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
                      onDeleteComponent(child.id);
                    }}
                    title="删除组件"
                  >
                    <IonIcon slot="icon-only" icon={trashOutline} />
                  </IonButton>
                </div>
              </div>
              <div className="child-content">{renderComponent(child, {
                parentId,
                onAddComponent,
                onUpdateComponent,
                onDeleteComponent,
                onDuplicateComponent,
                onSelectComponent,
                selectedComponent,
              })}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DropZone;

