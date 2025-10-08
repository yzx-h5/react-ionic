import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { IonButton, IonIcon, IonAccordionGroup, IonAccordion, IonReorderGroup, IonReorder } from '@ionic/react';
import type { ReorderEndCustomEvent } from '@ionic/react';
import { createOutline, trashOutline, chevronDownOutline, chevronForwardOutline, addOutline, reorderTwoOutline } from 'ionicons/icons';
import { RouteTreeNode, RouteTreeProps } from '@/types/RouteTree';
import { translateRouteTitle } from '@/utils/routeTranslation';
import './index.scss';

const RouteTree: React.FC<RouteTreeProps> = ({
  data,
  onEdit,
  onDelete,
  onAddChild,
  onReorder,
  onRefresh
}) => {
  const { t } = useTranslation();
  const language = useSelector((state: any) => state.language);
  
  // 使用 IonAccordionGroup 管理展开项
  const [openValues, setOpenValues] = useState<string[]>([]);
  
  // 获取翻译后的标题
  const getTranslatedTitle = useMemo(() => {
    return (node: any) => translateRouteTitle(node, t, language);
  }, [t, language]);
  
  // 通过 IonReorderGroup 进行拖拽排序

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

  // 统一处理同层级的拖拽排序结束事件
  const createHandleReorderEnd = useCallback((siblingNodes: RouteTreeNode[]) => {
    return (event: ReorderEndCustomEvent) => {
      // 防止事件冒泡到外层 ReorderGroup，造成父级也被重排
      event.stopPropagation();
      const from = event.detail.from;
      const to = event.detail.to;
      if (from === to) {
        event.detail.complete();
        return;
      }
      const moved = siblingNodes[from];
      const target = siblingNodes[to];
      if (moved && target && onReorder) {
        const position = to < from ? 'before' : 'after';
        onReorder(moved, target, position);
      }
      event.detail.complete();
    };
  }, [onReorder]);

  // 递归渲染路由树节点
  const renderTreeNode = (node: RouteTreeNode, level: number = 0, isLast: boolean = false, parentPrefix: string = '') => {
    const hasChildren = node.subItems && node.subItems.length > 0;
    const isExpanded = openValues.includes(node.id);

    return (
      <div key={node.id} className={`tree-node level-${level}`}>

        {hasChildren ? (
          <IonAccordion value={node.id} className={`tree-accordion`}>
            <div
              slot="header"
              className={`tree-node-content has-children`}
            >
              <div className='tree-node-expand'>
                <IonIcon 
                  icon={isExpanded ? chevronDownOutline : chevronForwardOutline} 
                  style={{ fontSize: '14px', color: 'var(--ion-color-medium)' }}
                />
              </div>

              <div className='tree-node-info'>
                <div className='tree-node-title'>
                  <IonIcon icon={node.icon} style={{ fontSize: '16px', marginRight: '8px', color: 'var(--ion-color-primary)' }} />
                  <span className='node-title'>{getTranslatedTitle(node)}</span>
                  <span className={`node-status ${node.isActive ? 'active' : 'inactive'}`}>
                    {node.isActive ? t('routes.active') : t('routes.inactive')}
                  </span>
                </div>
                <div className='tree-node-details'>
                  <span className='node-path'>{t('routes.path')}: {node.path}</span>
                  <span className='node-id'>ID: {node.id}</span>
                  <span className='node-level'>{t('routes.level')}: {node.level}</span>
                  <span className='node-order'>{t('routes.order')}: {node.order}</span>
                </div>
              </div>

              <div className='tree-node-actions'>
                <IonReorder className='drag-handle' title="拖拽排序">
                  <IonIcon icon={reorderTwoOutline} style={{ fontSize: '14px', color: 'var(--ion-color-medium)' }}></IonIcon>
                </IonReorder>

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
                  <IonReorderGroup disabled={false} onIonReorderEnd={createHandleReorderEnd(node.subItems)}>
                    {node.subItems.map((child: RouteTreeNode, index: number) => (
                      <div key={child.id}>
                        {renderTreeNode(child, level + 1, index === node.subItems!.length - 1, '')}
                      </div>
                    ))}
                  </IonReorderGroup>
                ) : null}
              </div>
            </div>
          </IonAccordion>
        ) : (
          <div 
            className={`tree-node-content`}
          >
            <div className='tree-node-expand'>
              <span className='tree-node-dot'>•</span>
            </div>

            <div className='tree-node-info'>
              <div className='tree-node-title'>
                <IonIcon icon={node.icon} style={{ fontSize: '16px', marginRight: '8px', color: 'var(--ion-color-primary)' }} />
                <span className='node-title'>{getTranslatedTitle(node)}</span>
                <span className={`node-status ${node.isActive ? 'active' : 'inactive'}`}>
                  {node.isActive ? t('routes.active') : t('routes.inactive')}
                </span>
              </div>
              <div className='tree-node-details'>
                <span className='node-path'>{t('routes.path')}: {node.path}</span>
                <span className='node-id'>ID: {node.id}</span>
                <span className='node-level'>{t('routes.level')}: {node.level}</span>
                <span className='node-order'>{t('routes.order')}: {node.order}</span>
              </div>
            </div>

            <div className='tree-node-actions'>
              <IonReorder className='drag-handle' title="拖拽排序">
                <IonIcon icon={reorderTwoOutline} style={{ fontSize: '14px', color: 'var(--ion-color-medium)' }}></IonIcon>
              </IonReorder>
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
          <h3>{t('routes.treeStructure')}</h3>
          <span className='tree-count'>{data.length} {t('routes.rootNodes')}</span>
        </div>
        <div className='tree-header-actions'>
          <IonButton fill='clear' size='small' onClick={toggleExpandCollapse}>
            {openValues.length === getAllNodeIds(data).length ? t('routes.collapseAll') : t('routes.expandAll')}
          </IonButton>
        </div>
      </div>
      <div className='tree-content'>
        {data.length > 0 ? (
          <IonAccordionGroup multiple={true} value={openValues} onIonChange={(e) => setOpenValues((e.detail.value as string[]) || [])}>
            <IonReorderGroup disabled={false} onIonReorderEnd={createHandleReorderEnd(data)}>
              {data.map((node, index) => (
                <div key={node.id}>
                  {renderTreeNode(node, 0, index === data.length - 1)}
                </div>
              ))}
            </IonReorderGroup>
          </IonAccordionGroup>
        ) : (
          <div className='empty-tree'>
            <p>{t('routes.noData')}</p>
            {onRefresh && (
              <IonButton onClick={onRefresh} size='small'>{t('routes.reload')}</IonButton>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RouteTree;
