import { get } from 'lodash';
import React, { useState, useEffect } from 'react';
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
import { getErrorMessage } from '@/utils/errorHandler';
import { assignRolePermissions, getPermissionsAndRouteTree, allPermissionsAndRouteTree } from '@/api/role';
import { RouteTreeNode } from '@/types/RouteTree';

const RolePermissionAssign: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [present] = useIonToast();

  
  const queryParams = new URLSearchParams(location.search);
  const roleId = queryParams.get('roleId') || '';

  const [roleName, setRoleName] = useState('');
  const [roleCode, setRoleCode] = useState('');
  const [apiPermissions, setApiPermissions] = useState<string[]>([]);
  const [routePermissions, setRoutePermissions] = useState<string[]>([]);
  const [apiPermissionSearch, setApiPermissionSearch] = useState('');
  
  
  const [availableApiPermissions, setAvailableApiPermissions] = useState<string[]>([]);
  const [routeTreeData, setRouteTreeData] = useState<RouteTreeNode[]>([]);
  const [openAccordions, setOpenAccordions] = useState<string[]>([]);

  useEffect(() => {
    if (roleId) {
      loadAllDataAndRolePermissions();
    }
  }, [roleId]);

  
  const loadAllDataAndRolePermissions = async () => {
    try {
      startLoading();
      
      
      const allRes = await allPermissionsAndRouteTree();
      
      if (get(allRes, 'statusCode') === 200) {
        const allData = get(allRes, 'data', {});
        
        
        const allApiPerms = get(allData, 'apiPermissions', []) as string[];
        setAvailableApiPermissions([...new Set(allApiPerms)].sort());
        
        
        const routeTree = get(allData, 'routeTree', []);
        const normalizedRouteTree = normalizeRouteTree(routeTree);
        setRouteTreeData(normalizedRouteTree);
        
        
        const allIds = getAllNodeIds(normalizedRouteTree);
        setOpenAccordions(allIds);
      }
      
      
      const roleRes = await getPermissionsAndRouteTree({ id: roleId });
      
      if (get(roleRes, 'statusCode') === 200) {
        const roleData = get(roleRes, 'data', {});
        
        
        setRoleName(get(roleData, 'roleName', ''));
        setRoleCode(get(roleData, 'roleCode', ''));
        
        
        const apiPerms = get(roleData, 'apiPermissions', []) as string[];
        setApiPermissions(apiPerms);
        
        
        const routePerms = get(roleData, 'routePermissions', []) as string[];
        setRoutePermissions(routePerms);
      } else {
        throw new Error(get(roleRes, 'message', '加载角色权限失败'));
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
      console.error('加载权限数据失败:', ex);
    } finally {
      stopLoading();
    }
  };

  
  const normalizeRouteTree = (nodes: any[]): RouteTreeNode[] => {
    return nodes.map(node => ({
      ...node,
      subItems: node.children ? normalizeRouteTree(node.children) : (node.subItems ? normalizeRouteTree(node.subItems) : [])
    }));
  };

  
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

  
  const handleApiPermissionToggle = (permission: string) => {
    const newPermissions = apiPermissions.includes(permission)
      ? apiPermissions.filter((p: string) => p !== permission)
      : [...apiPermissions, permission];
    setApiPermissions(newPermissions);
  };

  
  const handleRoutePermissionToggle = (path: string) => {
    const newPermissions = routePermissions.includes(path)
      ? routePermissions.filter((p: string) => p !== path)
      : [...routePermissions, path];
    setRoutePermissions(newPermissions);
  };

  
  const toggleAllApiPermissions = () => {
    const filteredApiPermissions = getFilteredApiPermissions();
    const isAllFilteredSelected = filteredApiPermissions.every((permission: string) => 
      apiPermissions.includes(permission)
    );

    if (isAllFilteredSelected) {
      
      const newPermissions = apiPermissions.filter((permission: string) => 
        !filteredApiPermissions.includes(permission)
      );
      setApiPermissions(newPermissions);
    } else {
      
      const newPermissions = [...new Set([...apiPermissions, ...filteredApiPermissions])];
      setApiPermissions(newPermissions);
    }
  };

  
  const toggleAllRoutePermissions = () => {
    const allRoutePaths = getAllRoutePaths(routeTreeData);
    const isAllSelected = allRoutePaths.every(path => routePermissions.includes(path));

    if (isAllSelected) {
      setRoutePermissions([]);
    } else {
      setRoutePermissions([...allRoutePaths]);
    }
  };

  
  const toggleAllAccordions = () => {
    const allIds = getAllNodeIds(routeTreeData);
    if (openAccordions.length === allIds.length) {
      setOpenAccordions([]);
    } else {
      setOpenAccordions(allIds);
    }
  };

  
  const renderRouteTreeNode = (node: RouteTreeNode, level: number = 0): React.ReactNode => {
    const hasChildren = node.subItems && node.subItems.length > 0;
    const isChecked = node.path && node.path !== '/' ? routePermissions.includes(node.path) : false;
    const isExpanded = openAccordions.includes(node.id);

    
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
        setTimeout(() => {
          history.goBack();
        }, 1000);
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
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

