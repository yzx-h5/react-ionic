import React, { useState, useCallback, useEffect } from 'react';
import { IonButton, IonIcon } from '@ionic/react';
import { createOutline, trashOutline, chevronDownOutline, chevronForwardOutline, addOutline, reorderTwoOutline } from 'ionicons/icons';
import { RouteTreeNode, RouteTreeProps } from '@/types/RouteTree';
import './index.scss';

const RouteTree: React.FC<RouteTreeProps> = ({
  data,
  onEdit,
  onDelete,
  onAddChild,
  onReorder,
  onRefresh
}) => {
  // 管理所有节点的展开状态 - 默认全部展开
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  
  // 拖拽状态管理
  const [draggedNode, setDraggedNode] = useState<RouteTreeNode | null>(null);
  const [dragOverNode, setDragOverNode] = useState<RouteTreeNode | null>(null);
  const [dragPosition, setDragPosition] = useState<'before' | 'after' | null>(null);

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

  // 数据变化时自动展开所有节点
  useEffect(() => {
    const allNodeIds = getAllNodeIds(data);
    setExpandedNodes(new Set(allNodeIds));
  }, [data, getAllNodeIds]);

  // 切换节点展开状态
  const toggleNode = useCallback((nodeId: string) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  }, []);

  // 展开所有节点
  const expandAll = useCallback(() => {
    const allNodeIds = getAllNodeIds(data);
    setExpandedNodes(new Set(allNodeIds));
  }, [data, getAllNodeIds]);

  // 收起所有节点
  const collapseAll = useCallback(() => {
    setExpandedNodes(new Set());
  }, []);

  // 拖拽开始
  const handleDragStart = useCallback((e: React.DragEvent, node: RouteTreeNode) => {
    setDraggedNode(node);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', node.id);
  }, []);

  // 拖拽进入
  const handleDragEnter = useCallback((e: React.DragEvent, node: RouteTreeNode) => {
    e.preventDefault();
    if (draggedNode && draggedNode.id !== node.id && draggedNode.parentId === node.parentId) {
      setDragOverNode(node);
    }
  }, [draggedNode]);

  // 拖拽移动
  const handleDragOver = useCallback((e: React.DragEvent, node: RouteTreeNode) => {
    e.preventDefault();
    if (draggedNode && draggedNode.id !== node.id && draggedNode.parentId === node.parentId) {
      const rect = e.currentTarget.getBoundingClientRect();
      const y = e.clientY - rect.top;
      const height = rect.height;
      
      // 根据鼠标位置判断是插入到前面还是后面
      if (y < height / 2) {
        setDragPosition('before');
      } else {
        setDragPosition('after');
      }
      setDragOverNode(node);
    }
  }, [draggedNode]);

  // 拖拽离开
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    // 只有当鼠标完全离开元素时才清除状态
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setDragOverNode(null);
      setDragPosition(null);
    }
  }, []);

  // 拖拽放下
  const handleDrop = useCallback((e: React.DragEvent, node: RouteTreeNode) => {
    e.preventDefault();
    
    if (draggedNode && dragPosition && onReorder && 
        draggedNode.id !== node.id && 
        draggedNode.parentId === node.parentId) {
      onReorder(draggedNode, node, dragPosition);
    }
    
    // 清除拖拽状态
    setDraggedNode(null);
    setDragOverNode(null);
    setDragPosition(null);
  }, [draggedNode, dragPosition, onReorder]);

  // 拖拽结束
  const handleDragEnd = useCallback(() => {
    setDraggedNode(null);
    setDragOverNode(null);
    setDragPosition(null);
  }, []);

  // 递归渲染路由树节点
  const renderTreeNode = (node: RouteTreeNode, level: number = 0, isLast: boolean = false, parentPrefix: string = '') => {
    const hasChildren = node.subItems && node.subItems.length > 0;
    const isExpanded = expandedNodes.has(node.id);
    const isDragging = draggedNode?.id === node.id;
    const isDragOver = dragOverNode?.id === node.id;
    const canDrop = draggedNode && draggedNode.parentId === node.parentId && draggedNode.id !== node.id;

    return (
      <div key={node.id} className={`tree-node level-${level}`}>
        {/* 拖拽指示线 - 上方 */}
        {isDragOver && dragPosition === 'before' && canDrop && (
          <div className="drag-indicator drag-indicator-before"></div>
        )}
        
        <div 
          className={`tree-node-content ${hasChildren ? 'has-children' : ''} ${isDragging ? 'dragging' : ''} ${isDragOver && canDrop ? 'drag-over' : ''}`}
          onClick={() => hasChildren && toggleNode(node.id)}
          draggable={true}
          onDragStart={(e) => handleDragStart(e, node)}
          onDragEnter={(e) => handleDragEnter(e, node)}
          onDragOver={(e) => handleDragOver(e, node)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, node)}
          onDragEnd={handleDragEnd}
        >
          {/* 展开按钮 */}
          <div className='tree-node-expand'>
            {hasChildren ? (
              <IonIcon 
                icon={isExpanded ? chevronDownOutline : chevronForwardOutline} 
                style={{ fontSize: '14px', color: 'var(--ion-color-medium)' }}
              />
            ) : (
              <span className='tree-node-dot'>•</span>
            )}
          </div>
          
          <div className='tree-node-info'>
            <div className='tree-node-title'>
              <IonIcon icon={node.icon} style={{ fontSize: '16px', marginRight: '8px', color: 'var(--ion-color-primary)' }} />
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
            {/* 拖拽手柄 */}
            <div className='drag-handle' title="拖拽排序">
              <IonIcon icon={reorderTwoOutline} style={{ fontSize: '14px', color: 'var(--ion-color-medium)' }}></IonIcon>
            </div>
            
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
        
        {/* 拖拽指示线 - 下方 */}
        {isDragOver && dragPosition === 'after' && canDrop && (
          <div className="drag-indicator drag-indicator-after"></div>
        )}
        
        {hasChildren && isExpanded && (
          <div className='tree-node-children'>
            {node.subItems.map((child: RouteTreeNode, index: number) => 
              renderTreeNode(child, level + 1, index === node.subItems.length - 1, '')
            )}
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
          <span className='tree-count'>共 {data.length} 个根节点</span>
        </div>
        <div className='tree-header-actions'>
          <IonButton fill='clear' size='small' onClick={expandAll}>
            展开全部
          </IonButton>
          <IonButton fill='clear' size='small' onClick={collapseAll}>
            收起全部
          </IonButton>
        </div>
      </div>
      <div className='tree-content'>
        {data.length > 0 ? (
          data.map((node, index) => renderTreeNode(node, 0, index === data.length - 1))
        ) : (
          <div className='empty-tree'>
            <p>暂无路由树数据</p>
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
