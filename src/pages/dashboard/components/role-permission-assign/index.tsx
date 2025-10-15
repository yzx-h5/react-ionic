import { get } from 'lodash';
import React, { useState, useEffect, useCallback } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import {
  IonLabel,
  IonButton,
  IonSearchbar,
  IonIcon,
  useIonToast,
  IonCheckbox,
  IonItem,
  IonAccordionGroup,
  IonAccordion,
} from '@ionic/react';
import { arrowBackOutline, saveOutline, chevronDownOutline, chevronForwardOutline } from 'ionicons/icons';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { assignRolePermissions, getPermissionsAndRouteTree, allPermissionsAndRouteTree } from '@/api/role';

interface RouteTreeNode {
  id: string;
  title: string;
  path: string;
  componentPath?: string;
  icon?: string;
  level: number;
  order: number;
  isActive: boolean;
  parentId: string | null;
  subItems?: RouteTreeNode[];
  children?: RouteTreeNode[];
}

const RolePermissionAssign: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [present] = useIonToast();

  // 从路由参数获取角色ID
  const queryParams = new URLSearchParams(location.search);
  const roleId = queryParams.get('roleId') || '';

  const [roleName, setRoleName] = useState('');
  const [roleCode, setRoleCode] = useState('');
  const [apiPermissions, setApiPermissions] = useState<string[]>([]);
  const [routePermissions, setRoutePermissions] = useState<string[]>([]);
  const [apiPermissionSearch, setApiPermissionSearch] = useState('');
  
  // 动态获取的权限列表
  const [availableApiPermissions, setAvailableApiPermissions] = useState<string[]>([]);
  const [routeTreeData, setRouteTreeData] = useState<RouteTreeNode[]>([]);
  const [openAccordions, setOpenAccordions] = useState<string[]>([]);

  useEffect(() => {
    if (roleId) {
      loadAllDataAndRolePermissions();
    }
  }, [roleId]);

  // 先加载所有权限和路由树，再加载角色已选的权限
  const loadAllDataAndRolePermissions = async () => {
    try {
      startLoading();
      
      // 1. 先获取所有可用的权限和路由树
      const allRes = await allPermissionsAndRouteTree();
      
      if (get(allRes, 'statusCode') === 200) {
        const allData = get(allRes, 'data', {});
        
        // 设置所有可用的API权限
        const allApiPerms = get(allData, 'apiPermissions', []) as string[];
        setAvailableApiPermissions([...new Set(allApiPerms)].sort());
        
        // 设置路由树，统一使用 subItems
        const routeTree = get(allData, 'routeTree', []);
        const normalizedRouteTree = normalizeRouteTree(routeTree);
        setRouteTreeData(normalizedRouteTree);
        
        // 默认展开所有节点
        const allIds = getAllNodeIds(normalizedRouteTree);
        setOpenAccordions(allIds);
      }
      
      // 2. 再获取该角色已选的权限
      const roleRes = await getPermissionsAndRouteTree({ id: roleId });
      
      if (get(roleRes, 'statusCode') === 200) {
        const roleData = get(roleRes, 'data', {});
        
        // 设置角色信息
        setRoleName(get(roleData, 'roleName', ''));
        setRoleCode(get(roleData, 'roleCode', ''));
        
        // 设置角色已选的API权限
        const apiPerms = get(roleData, 'apiPermissions', []) as string[];
        setApiPermissions(apiPerms);
        
        // 设置角色已选的路由权限
        const routePerms = get(roleData, 'routePermissions', []) as string[];
        setRoutePermissions(routePerms);
      } else {
        throw new Error(get(roleRes, 'message', '加载角色权限失败'));
      }
    } catch (ex: any) {
      showAlert(ex);
      console.error('加载权限数据失败:', ex);
    } finally {
      stopLoading();
    }
  };

  // 标准化路由树数据，将 children 转换为 subItems
  const normalizeRouteTree = (nodes: any[]): RouteTreeNode[] => {
    return nodes.map(node => ({
      ...node,
      subItems: node.children ? normalizeRouteTree(node.children) : (node.subItems ? normalizeRouteTree(node.subItems) : [])
    }));
  };

  // 获取所有节点ID（用于展开/收起）
  const getAllNodeIds = (nodes: RouteTreeNode[]): string[] => {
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
  };

  // 获取所有路由路径（递归）
  const getAllRoutePaths = (nodes: RouteTreeNode[]): string[] => {
    const paths: string[] = [];
    const traverse = (nodeList: RouteTreeNode[]) => {
      nodeList.forEach(node => {
        if (node.path && node.path.trim() !== '' && node.path !== '/') {
          paths.push(node.path);
        }
        if (node.subItems && node.subItems.length > 0) {
          traverse(node.subItems);
        }
      });
    };
    traverse(nodes);
    return paths;
  };

  // 获取过滤后的API权限
  const getFilteredApiPermissions = () => {
    const allPermissions = [...new Set([...availableApiPermissions, ...apiPermissions])].sort();
    if (!apiPermissionSearch.trim()) {
      return allPermissions;
    }
    const searchTerm = apiPermissionSearch.toLowerCase();
    return allPermissions.filter(permission =>
      permission.toLowerCase().includes(searchTerm)
    );
  };

  // 处理API权限选择
  const handleApiPermissionToggle = (permission: string) => {
    const newPermissions = apiPermissions.includes(permission)
      ? apiPermissions.filter((p: string) => p !== permission)
      : [...apiPermissions, permission];
    setApiPermissions(newPermissions);
  };

  // 处理路由权限选择
  const handleRoutePermissionToggle = (path: string) => {
    const newPermissions = routePermissions.includes(path)
      ? routePermissions.filter((p: string) => p !== path)
      : [...routePermissions, path];
    setRoutePermissions(newPermissions);
  };

  // 全选/取消全选API权限
  const toggleAllApiPermissions = () => {
    const filteredApiPermissions = getFilteredApiPermissions();
    const isAllFilteredSelected = filteredApiPermissions.every((permission: string) => 
      apiPermissions.includes(permission)
    );

    if (isAllFilteredSelected) {
      // 取消选择当前搜索结果中的所有权限
      const newPermissions = apiPermissions.filter((permission: string) => 
        !filteredApiPermissions.includes(permission)
      );
      setApiPermissions(newPermissions);
    } else {
      // 选择当前搜索结果中的所有权限
      const newPermissions = [...new Set([...apiPermissions, ...filteredApiPermissions])];
      setApiPermissions(newPermissions);
    }
  };

  // 全选/取消全选所有路由权限
  const toggleAllRoutePermissions = () => {
    const allRoutePaths = getAllRoutePaths(routeTreeData);
    const isAllSelected = allRoutePaths.every(path => routePermissions.includes(path));

    if (isAllSelected) {
      setRoutePermissions([]);
    } else {
      setRoutePermissions([...allRoutePaths]);
    }
  };

  // 展开/收起所有节点
  const toggleAllAccordions = () => {
    const allIds = getAllNodeIds(routeTreeData);
    if (openAccordions.length === allIds.length) {
      setOpenAccordions([]);
    } else {
      setOpenAccordions(allIds);
    }
  };

  // 渲染路由树节点
  const renderRouteTreeNode = (node: RouteTreeNode, level: number = 0): React.ReactNode => {
    const hasChildren = node.subItems && node.subItems.length > 0;
    const isChecked = node.path && node.path !== '/' ? routePermissions.includes(node.path) : false;
    const isExpanded = openAccordions.includes(node.id);

    // 处理复选框点击，阻止事件冒泡到手风琴
    const handleCheckboxClick = (e: React.MouseEvent) => {
      e.stopPropagation();
    };

    const handleCheckboxChange = (path: string) => {
      handleRoutePermissionToggle(path);
    };

    return (
      <div key={node.id} className={`permission-tree-node level-${level}`}>
        {hasChildren ? (
          <IonAccordion value={node.id} className="permission-accordion">
            <div slot="header" className="permission-node-header">
              <div className="node-checkbox" onClick={handleCheckboxClick}>
                {node.path && node.path !== '/' && (
                  <IonCheckbox
                    checked={isChecked}
                    onIonChange={() => handleCheckboxChange(node.path)}
                  />
                )}
              </div>
              <div className="node-info">
                <IonIcon 
                  icon={isExpanded ? chevronDownOutline : chevronForwardOutline}
                  style={{ fontSize: '14px', marginRight: '8px', color: 'var(--ion-color-medium)' }}
                />
                <span className="node-title">{node.title}</span>
                {node.path && node.path !== '/' && (
                  <span className="node-path">{node.path}</span>
                )}
              </div>
            </div>
            <div slot="content" className="permission-node-children">
              {node.subItems?.map(child => renderRouteTreeNode(child, level + 1))}
            </div>
          </IonAccordion>
        ) : (
          <div className="permission-node-content">
            <div className="node-checkbox">
              {node.path && node.path !== '/' && (
                <IonCheckbox
                  checked={isChecked}
                  onIonChange={() => handleCheckboxChange(node.path)}
                />
              )}
            </div>
            <div className="node-info">
              <span className="node-dot">•</span>
              <span className="node-title">{node.title}</span>
              {node.path && node.path !== '/' && (
                <span className="node-path">{node.path}</span>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // 保存权限分配
  const handleSavePermissions = async () => {
    try {
      startLoading();
      const assignData = {
        roleId: roleId,
        apiPermissions: apiPermissions,
        routePermissions: routePermissions
      };

      const res = await assignRolePermissions(assignData);

      if (get(res, 'statusCode') === 200) {
        present({
          message: '权限分配成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        
        // 延迟返回，让用户看到成功提示
        setTimeout(() => {
          history.goBack();
        }, 1000);
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: any) {
      showAlert(ex);
    } finally {
      stopLoading();
    }
  };

  return (
    <div className="role-permission-assign-container">
      <div className="page-header">
        <IonButton fill="clear" onClick={() => history.goBack()} className="back-btn">
          <IonIcon slot="icon-only" icon={arrowBackOutline} />
        </IonButton>
        <span>分配权限: {roleName}</span>
        <IonButton onClick={handleSavePermissions} className="save-btn" size="small">
          <IonIcon slot="start" icon={saveOutline} />
          保存
        </IonButton>
      </div>

      <div className="permission-content">
        {/* API权限部分 */}
        <div className="permission-section">
          <div className="section-header">
            <h2>API权限</h2>
            <div className="section-actions">
              <span className="selected-count">已选择: {apiPermissions.length}个</span>
              <IonButton size="small" fill="clear" onClick={toggleAllApiPermissions}>
                {getFilteredApiPermissions().every((permission: string) => 
                  apiPermissions.includes(permission)
                ) && getFilteredApiPermissions().length > 0 ? '取消全选' : '全选'}
              </IonButton>
            </div>
          </div>

          <IonSearchbar
            value={apiPermissionSearch}
            placeholder="搜索API权限..."
            onIonInput={(e) => setApiPermissionSearch(e.detail.value!)}
            showClearButton="always"
            className="permission-search"
          />

          <div className="permission-list">
            {getFilteredApiPermissions().map((permission) => (
              <IonItem key={permission} lines="none" className="permission-item">
                <IonCheckbox
                  aria-label={`选择API权限: ${permission}`}
                  checked={apiPermissions.includes(permission)}
                  onIonChange={() => handleApiPermissionToggle(permission)}
                />
                <IonLabel className="ion-margin-start permission-label">
                  {permission}
                  {!availableApiPermissions.includes(permission) && 
                    <span className="permission-tag">(已存在)</span>
                  }
                </IonLabel>
              </IonItem>
            ))}
          </div>
        </div>

        {/* 路由权限部分 */}
        <div className="permission-section">
          <div className="section-header">
            <h2>路由权限</h2>
            <div className="section-actions">
              <span className="selected-count">已选择: {routePermissions.length}个</span>
              <IonButton size="small" fill="clear" onClick={toggleAllRoutePermissions}>
                {getAllRoutePaths(routeTreeData).every(path => routePermissions.includes(path)) &&
                 getAllRoutePaths(routeTreeData).length > 0 ? '取消全选' : '全选'}
              </IonButton>
            </div>
          </div>

          <div className="route-tree-container">
            {routeTreeData.length > 0 ? (
              <IonAccordionGroup 
                multiple={true} 
                value={openAccordions}
                disabled={true}
              >
                {routeTreeData.map(node => renderRouteTreeNode(node, 0))}
              </IonAccordionGroup>
            ) : (
              <div className="empty-state">暂无路由数据</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RolePermissionAssign;

