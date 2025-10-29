import React, { useState, useCallback, useEffect, useRef } from 'react';
import { IonButton, IonIcon, IonAccordionGroup, IonAccordion } from '@ionic/react';
import { createOutline, trashOutline, chevronDownOutline, chevronForwardOutline, addOutline, reorderTwoOutline, copyOutline } from 'ionicons/icons';
import { RouteTreeNode, RouteTreeProps } from '@/types/RouteTree';
import { getIconByName } from '@/utils/common';
import './index.scss';

const RouteTree: React.FC<RouteTreeProps> = ({
  data,
  onEdit,
  onDelete,
  onAddChild,
  onReorder,
  onMoveToParent,
  onCopy,
  onRefresh
}) => {
  // 使用 IonAccordionGroup 管理展开项
  const [openValues, setOpenValues] = useState<string[]>([]);
  
  // 拖拽状态管理
  const [draggedNode, setDraggedNode] = useState<RouteTreeNode | null>(null);
  const [dragOverNode, setDragOverNode] = useState<string | null>(null);
  const [dragOverParent, setDragOverParent] = useState<string | null>(null);
  const dragCounterRef = useRef(0);

  // 获取所有节点ID（递归）
  const getAllNodeIds = useCallback((nodes: RouteTreeNode[]): string[] => {
    const ids: string[] = [];
    const traverse = (nodeList: RouteTreeNode[]) => {
      nodeList.forEach(node => {
        if (node.subItems && node.subItems.length > 0) {
          ids.push(node.id);
          traverse(node.subItems);
        }
      });
    };
    traverse(nodes);
    return ids;
  }, []);

  // 数据变化时自动展开所有有子节点的项
  useEffect(() => {
    const allNodeIds = getAllNodeIds(data);
    setOpenValues(allNodeIds);
  }, [data, getAllNodeIds]);

  // 展开所有节点
  const expandAll = useCallback(() => {
    const allNodeIds = getAllNodeIds(data);
    setOpenValues(allNodeIds);
  }, [data, getAllNodeIds]);

  // 收起所有节点
  const collapseAll = useCallback(() => {
    setOpenValues([]);
  }, []);

  // 切换展开/收起
  const toggleExpandCollapse = useCallback(() => {
    const allNodeIds = getAllNodeIds(data);
    if (openValues.length === allNodeIds.length) {
      setOpenValues([]);
    } else {
      setOpenValues(allNodeIds);
    }
  }, [data, getAllNodeIds, openValues]);

  // 拖拽开始处理
  const handleDragStart = useCallback((e: React.DragEvent, node: RouteTreeNode) => {
    setDraggedNode(node);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', node.id);
    
    // 设置拖拽图像
    const dragImage = e.currentTarget.cloneNode(true) as HTMLElement;
    dragImage.style.opacity = '0.5';
    dragImage.style.transform = 'rotate(2deg)';
    document.body.appendChild(dragImage);
    e.dataTransfer.setDragImage(dragImage, 0, 0);
    
    // 延迟移除拖拽图像
    setTimeout(() => {
      document.body.removeChild(dragImage);
    }, 0);
  }, []);

  // 拖拽进入处理
  const handleDragEnter = useCallback((e: React.DragEvent, node: RouteTreeNode) => {
    e.preventDefault();
    e.stopPropagation();
    
    dragCounterRef.current++;
    
    // 不能拖拽到自己或自己的子节点
    if (draggedNode && draggedNode.id !== node.id && !isDescendant(draggedNode, node)) {
      setDragOverNode(node.id);
      setDragOverParent(node.parentId || '');
    }
  }, [draggedNode]);

  // 拖拽离开处理
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    dragCounterRef.current--;
    
    if (dragCounterRef.current === 0) {
      setDragOverNode(null);
      setDragOverParent(null);
    }
  }, []);

  // 拖拽悬停处理
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  // 拖拽放置处理
  const handleDrop = useCallback((e: React.DragEvent, targetNode: RouteTreeNode) => {
    e.preventDefault();
    e.stopPropagation();
    
    dragCounterRef.current = 0;
    setDragOverNode(null);
    setDragOverParent(null);
    
    if (!draggedNode) return;
    
    // 检查是否是跨父节点拖拽
    if (draggedNode.parentId !== targetNode.parentId) {
      // 跨父节点拖拽
      if (onMoveToParent) {
        onMoveToParent(draggedNode, targetNode);
      }
    } else {
      // 同父节点内的排序
      if (onReorder) {
        onReorder(draggedNode, targetNode, 'after');
      }
    }
    
    setDraggedNode(null);
  }, [draggedNode, onReorder, onMoveToParent]);

  // 拖拽结束处理
  const handleDragEnd = useCallback(() => {
    setDraggedNode(null);
    setDragOverNode(null);
    setDragOverParent(null);
    dragCounterRef.current = 0;
  }, []);

  // 检查是否是子节点
  const isDescendant = useCallback((parent: RouteTreeNode, child: RouteTreeNode): boolean => {
    if (parent.id === child.id) return true;
    if (parent.subItems) {
      return parent.subItems.some(subItem => isDescendant(subItem, child));
    }
    return false;
  }, []);

  // 递归渲染路由树节点
  const renderTreeNode = (node: RouteTreeNode, level: number = 0, isLast: boolean = false, parentPrefix: string = '') => {
    const hasChildren = node.subItems && node.subItems.length > 0;
    const isExpanded = openValues.includes(node.id);
    const isDragging = draggedNode?.id === node.id;
    const isDragOver = dragOverNode === node.id;

    return (
      <div key={node.id} className={`tree-node level-${level}`}>

        {hasChildren ? (
          <IonAccordion value={node.id} className={`tree-accordion`}>
            <div
              slot="header"
              className={`tree-node-content has-children ${isDragging ? 'dragging' : ''} ${isDragOver ? 'drag-over' : ''}`}
              draggable={true}
              onDragStart={(e) => handleDragStart(e, node)}
              onDragEnter={(e) => handleDragEnter(e, node)}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, node)}
              onDragEnd={handleDragEnd}
            >
              <div className='tree-node-expand'>
                <IonIcon 
                  icon={isExpanded ? chevronDownOutline : chevronForwardOutline} 
                  style={{ fontSize: '14px', color: 'var(--ion-color-medium)' }}
                />
              </div>

              <div className='tree-node-info'>
                <div className='tree-node-title'>
                  <IonIcon icon={getIconByName(node.icon)} style={{ fontSize: '16px', marginRight: '8px', color: 'var(--ion-color-primary)' }} />
                  <span className='node-title'>{node.title}</span>
                  <span className={`node-status ${node.isActive ? 'active' : 'inactive'}`}>
                    {node.isActive ? '启用' : '禁用'}
                  </span>
                </div>
                <div className='tree-node-details'>
                  <span className='node-path'>路径: {node.path}</span>
                  <span className='node-id'>ID: {node.id}</span>
                  <span className='node-level'>层级: {node.level}</span>
                  <span className='node-order'>排序: {node.order}</span>
                </div>
              </div>

              <div className='tree-node-actions'>
                <div className='drag-handle' title="拖拽排序">
                  <IonIcon icon={reorderTwoOutline} style={{ fontSize: '14px', color: 'var(--ion-color-medium)' }}></IonIcon>
                </div>

                {onCopy && (
                  <IonButton 
                    fill='clear' 
                    size='small' 
                    className='copy-btn' 
                    onClick={(e) => {
                      e.stopPropagation();
                      onCopy?.(node);
                    }}
                    title="复制节点"
                  >
                    <IonIcon slot='icon-only' icon={copyOutline} style={{ fontSize: '14px' }}></IonIcon>
                  </IonButton>
                )}
                {onAddChild && (
                  <IonButton 
                    fill='clear' 
                    size='small' 
                    className='add-child-btn' 
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddChild?.(node);
                    }}
                    title="添加子节点"
                  >
                    <IonIcon slot='icon-only' icon={addOutline} style={{ fontSize: '14px' }}></IonIcon>
                  </IonButton>
                )}
                {onEdit && (
                  <IonButton 
                    fill='clear' 
                    size='small' 
                    className='edit-btn' 
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit?.(node);
                    }}
                    title="编辑节点"
                  >
                    <IonIcon slot='icon-only' icon={createOutline} style={{ fontSize: '14px' }}></IonIcon>
                  </IonButton>
                )}
                {onDelete && (
                  <IonButton 
                    fill='clear' 
                    size='small' 
                    className='delete-btn' 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete?.(node._id || node.id);
                    }}
                    title="删除节点"
                  >
                    <IonIcon slot='icon-only' icon={trashOutline} style={{ fontSize: '14px' }}></IonIcon>
                  </IonButton>
                )}
              </div>
            </div>

            <div slot="content">
              <div className='tree-node-children'>
                {node.subItems && node.subItems.length > 0 ? (
                  <div className="drag-container">
                    {node.subItems.map((child: RouteTreeNode, index: number) => (
                      <div key={child.id}>
                        {renderTreeNode(child, level + 1, index === node.subItems!.length - 1, '')}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </IonAccordion>
        ) : (
          <div 
            className={`tree-node-content ${isDragging ? 'dragging' : ''} ${isDragOver ? 'drag-over' : ''}`}
            draggable={true}
            onDragStart={(e) => handleDragStart(e, node)}
            onDragEnter={(e) => handleDragEnter(e, node)}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, node)}
            onDragEnd={handleDragEnd}
          >
            <div className='tree-node-expand'>
              <span className='tree-node-dot'>•</span>
            </div>

            <div className='tree-node-info'>
              <div className='tree-node-title'>
                <IonIcon icon={getIconByName(node.icon)} style={{ fontSize: '16px', marginRight: '8px', color: 'var(--ion-color-primary)' }} />
                <span className='node-title'>{node.title}</span>
                <span className={`node-status ${node.isActive ? 'active' : 'inactive'}`}>
                  {node.isActive ? '启用' : '禁用'}
                </span>
              </div>
              <div className='tree-node-details'>
                <span className='node-path'>路径: {node.path}</span>
                <span className='node-id'>ID: {node.id}</span>
                <span className='node-level'>层级: {node.level}</span>
                <span className='node-order'>排序: {node.order}</span>
              </div>
            </div>

            <div className='tree-node-actions'>
              <div className='drag-handle' title="拖拽排序">
                <IonIcon icon={reorderTwoOutline} style={{ fontSize: '14px', color: 'var(--ion-color-medium)' }}></IonIcon>
              </div>
              {onCopy && (
                <IonButton 
                  fill='clear' 
                  size='small' 
                  className='copy-btn' 
                  onClick={(e) => {
                    e.stopPropagation();
                    onCopy(node);
                  }}
                  title="复制节点"
                >
                  <IonIcon slot='icon-only' icon={copyOutline} style={{ fontSize: '14px' }}></IonIcon>
                </IonButton>
              )}
              {onAddChild && (
                <IonButton 
                  fill='clear' 
                  size='small' 
                  className='add-child-btn' 
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddChild(node);
                  }}
                  title="添加子节点"
                >
                  <IonIcon slot='icon-only' icon={addOutline} style={{ fontSize: '14px' }}></IonIcon>
                </IonButton>
              )}
              {onEdit && (
                <IonButton 
                  fill='clear' 
                  size='small' 
                  className='edit-btn' 
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(node);
                  }}
                  title="编辑节点"
                >
                  <IonIcon slot='icon-only' icon={createOutline} style={{ fontSize: '14px' }}></IonIcon>
                </IonButton>
              )}
              {onDelete && (
                <IonButton 
                  fill='clear' 
                  size='small' 
                  className='delete-btn' 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(node._id || node.id);
                  }}
                  title="删除节点"
                >
                  <IonIcon slot='icon-only' icon={trashOutline} style={{ fontSize: '14px' }}></IonIcon>
                </IonButton>
              )}
            </div>
          </div>
        )}

      </div>
    );
  };

  return (
    <div className='route-tree-container'>
      <div className='tree-header'>
        <div className='tree-header-left'>
          <h3>路由树结构</h3>
          <span className='tree-count'>{data.length} 个根节点</span>
        </div>
        <div className='tree-header-actions'>
          <IonButton fill='clear' size='small' onClick={toggleExpandCollapse}>
            {openValues.length === getAllNodeIds(data).length ? '全部收起' : '全部展开'}
          </IonButton>
        </div>
      </div>
      <div className='tree-content'>
        {data.length > 0 ? (
          <IonAccordionGroup multiple={true} value={openValues} onIonChange={(e) => setOpenValues((e.detail.value as string[]) || [])}>
            <div className="drag-container">
              {data.map((node, index) => (
                <div key={node.id}>
                  {renderTreeNode(node, 0, index === data.length - 1)}
                </div>
              ))}
            </div>
          </IonAccordionGroup>
        ) : (
          <div className='empty-tree'>
            <p>暂无数据</p>
            {onRefresh && (
              <IonButton onClick={onRefresh} size='small'>重新加载</IonButton>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RouteTree;
