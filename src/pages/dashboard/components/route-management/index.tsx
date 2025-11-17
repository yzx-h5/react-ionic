import { get } from 'lodash';
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  IonLabel,
  IonButton,
  IonSearchbar,
  IonIcon,
  useIonToast,
  IonAlert,
  IonModal,
  IonContent,
  IonFooter,
} from '@ionic/react';
import { refreshOutline, trashOutline, createOutline, listOutline, gitNetworkOutline } from 'ionicons/icons';
import { ColumnDef } from '@tanstack/react-table';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import Toggle from '@/components/toggle';
import { formatDate } from '@/utils/common';
import { getErrorMessage } from '@/utils/errorHandler';
import ReactPaginate from '@/components/pagination';
import TanStackTable from '@/components/react-table';
import CustomInput from '@/components/custom-input';
import RouteTree from '@/components/route-tree';
import { RouteTreeNode } from '@/types/RouteTree';
import { SETPAGESIZE } from '@/redux/type';
import { WarningData } from '@/redux/types';
import {
  queryMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  batchDeleteMenuItems,
  getMenuTree
} from '@/api/menu-item';

const RouteManagement: React.FC = () => {
  const dispatch = useDispatch();
  const pageSize = useSelector((state: any) => state.pageSize);
  const containerRef = useRef<HTMLDivElement>(null);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [routes, setRoutes] = useState<any[]>([]);
  const [present] = useIonToast();
  const [page, setPage] = useState(1);
  const [rotate, setRotate] = useState(false);
  const [sortBy, setSortBy] = useState<string>('updateTime');
  const [sortOrder, setSortOrder] = useState<string>('desc');
  const [searchTerm, setSearchTerm] = useState('');
  const [totalPages, setTotalPages] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState<any>({});
  const [formData, setFormData] = useState<any>({
    _id: '',
    id: '',
    uid: '',
    title: '',
    path: '',
    componentPath: '',
    icon: '',
    parentId: '',
    level: '',
    order: '',
    isActive: true
  });
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [showBatchDeleteAlert, setShowBatchDeleteAlert] = useState(false);
  const [showSingleDeleteAlert, setShowSingleDeleteAlert] = useState(false);
  const [deletingRouteId, setDeletingRouteId] = useState<string>('');
  const [menuTree, setMenuTree] = useState<any[]>([]);
  const [showTreeView, setShowTreeView] = useState(true);

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    loadMenuItems();
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);

  const reloadMenuTree = async () => {
    try {
      const menuTreeResponse = await getMenuTree();
      if (menuTreeResponse && menuTreeResponse.statusCode === 200) {
        setMenuTree(menuTreeResponse.data || []);
      }
    } catch (error) { }
  };

  // 处理添加子节点
  const handleAddChild = (parentNode: RouteTreeNode) => {
    const getNextOrder = (parentNode: RouteTreeNode) => {
      if (!parentNode.subItems || parentNode.subItems.length === 0) {
        return 1;
      }
      const maxOrder = Math.max(...parentNode.subItems.map((item: RouteTreeNode) => item.order || 0));
      return maxOrder + 1;
    };

    // 设置表单数据，预填充父级信息
    setFormData({
      _id: '',
      id: '',
      uid: '',
      title: '',
      path: parentNode.path === '/' ? '/' : parentNode.path + '/',
      componentPath: '',
      icon: '',
      parentId: parentNode.id,
      level: parentNode.level + 1,
      order: getNextOrder(parentNode),
      isActive: true
    });
    
    setWarnings([]);
    setTouched(false);
    setIsCreateModalOpen(true);
  };

  // 处理拖拽排序（同父节点内）
  const handleReorder = async (draggedNode: RouteTreeNode, targetNode: RouteTreeNode, position: 'before' | 'after') => {
    try {
      startLoading();
      
      // 获取同级所有节点并按当前排序排序
      let siblings: RouteTreeNode[] = [];
      if (draggedNode.parentId === '') {
        siblings = menuTree.filter(node => node.parentId === '').sort((a: RouteTreeNode, b: RouteTreeNode) => a.order - b.order);
      } else {
        // 子节点 - 需要从菜单树中找到父节点
        const findNodeInTree = (nodes: RouteTreeNode[], nodeId: string | null): RouteTreeNode | null => {
          if (!nodeId) return null;
          for (const node of nodes) {
            if (node.id === nodeId) return node;
            if (node.subItems && node.subItems.length > 0) {
              const found = findNodeInTree(node.subItems, nodeId);
              if (found) return found;
            }
          }
          return null;
        };
        
        const parentNode = findNodeInTree(menuTree, draggedNode.parentId);
        if (parentNode && parentNode.subItems) {
          siblings = parentNode.subItems.sort((a: RouteTreeNode, b: RouteTreeNode) => a.order - b.order);
        }
      }

      // 移除拖拽的节点
      siblings = siblings.filter(node => node.id !== draggedNode.id);
      
      // 找到目标节点在数组中的位置
      const targetIndex = siblings.findIndex(node => node.id === targetNode.id);
      
      // 根据位置插入拖拽的节点
      if (position === 'before') {
        siblings.splice(targetIndex, 0, draggedNode);
      } else {
        siblings.splice(targetIndex + 1, 0, draggedNode);
      }
      
      // 重新分配排序号
      const updatePromises = siblings.map(async (node, index) => {
        const newOrder = index + 1;
        if (node.order !== newOrder) {
          const updateData = {
            _id: node._id,
            id: node.id,
            title: node.title,
            path: node.path,
            icon: node.icon,
            parentId: node.parentId || '',
            level: node.level,
            order: newOrder,
            isActive: node.isActive
          };
          
          return updateMenuItem(updateData);
        }
        return Promise.resolve({ statusCode: 200 });
      });
      
      const results = await Promise.all(updatePromises);
      
      // 检查是否所有更新都成功
      const allSuccess = results.every(result => get(result, 'statusCode') === 200);
      
      if (allSuccess) {
        await loadMenuItems(); // 重新加载表格数据
        await reloadMenuTree(); // 重新加载菜单树
        
        present({
          message: '排序更新成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
      } else {
        throw new Error('部分排序更新失败');
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex) || '排序更新失败');
    } finally {
      stopLoading();
    }
  };

  // 处理复制节点
  const handleCopyNode = async (node: RouteTreeNode) => {
    try {
      startLoading();
      
      // 生成新的路由ID（在原ID基础上+1）
      const generateNewId = (originalId: string): string => {
        // 提取数字部分
        const match = originalId.match(/^(.+?)(\d+)$/);
        if (match) {
          const prefix = match[1];
          const number = parseInt(match[2]);
          return `${prefix}${number + 1}`;
        } else {
          // 如果没有数字后缀，直接添加1
          return `${originalId}1`;
        }
      };

      // 计算新节点的排序号（放在原节点后面）
      const getNextOrder = (parentNode: RouteTreeNode, currentNode: RouteTreeNode) => {
        if (!parentNode.subItems || parentNode.subItems.length === 0) {
          return currentNode.order + 1;
        }
        // 找到当前节点在父节点中的位置
        const currentIndex = parentNode.subItems.findIndex(item => item.id === currentNode.id);
        if (currentIndex >= 0 && currentIndex < parentNode.subItems.length - 1) {
          // 插入到当前节点后面
          return currentNode.order + 1;
        } else {
          // 如果是最后一个节点，直接+1
          return currentNode.order + 1;
        }
      };

      // 查找父节点
      const findParentNode = (nodes: RouteTreeNode[], nodeId: string): RouteTreeNode | null => {
        for (const node of nodes) {
          if (node.id === nodeId) return node;
          if (node.subItems && node.subItems.length > 0) {
            const found = findParentNode(node.subItems, nodeId);
            if (found) return found;
          }
        }
        return null;
      };

      const parentNode = node.parentId ? findParentNode(menuTree, node.parentId) : null;
      const newOrder = parentNode ? getNextOrder(parentNode, node) : node.order + 1;

      // 创建复制数据
      const copyData = {
        id: generateNewId(node.id),
        title: `${node.title} (副本)`,
        path: node.path,
        componentPath: (node as any).componentPath || '',
        icon: node.icon,
        parentId: node.parentId || '',
        level: node.level,
        order: newOrder,
        isActive: node.isActive
      };

      const res = await createMenuItem(copyData);

      if (get(res, 'statusCode') === 200) {
        await loadMenuItems(); // 重新加载表格数据
        await reloadMenuTree(); // 重新加载菜单树
        
        present({
          message: '节点复制成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex) || '节点复制失败');
    } finally {
      stopLoading();
    }
  };

  // 处理跨父节点拖拽
  const handleMoveToParent = async (draggedNode: RouteTreeNode, newParentNode: RouteTreeNode) => {
    try {
      startLoading();
      const getNextOrder = (parentNode: RouteTreeNode) => {
        if (!parentNode.subItems || parentNode.subItems.length === 0) {
          return 1;
        }
        const maxOrder = Math.max(...parentNode.subItems.map((item: RouteTreeNode) => item.order || 0));
        return maxOrder + 1;
      };

      // 更新拖拽节点的父级和层级信息
      const updateData = {
        _id: draggedNode._id,
        id: draggedNode.id,
        title: draggedNode.title,
        path: draggedNode.path,
        icon: draggedNode.icon,
        parentId: newParentNode.id,
        level: newParentNode.level + 1,
        order: getNextOrder(newParentNode),
        isActive: draggedNode.isActive
      };

      const res = await updateMenuItem(updateData);

      if (get(res, 'statusCode') === 200) {
        await loadMenuItems();
        await reloadMenuTree();
        
        present({
          message: '节点移动成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex) || '节点移动失败');
    } finally {
      stopLoading();
    }
  };

  const init = async () => {
    try {
      startLoading();
      setPage(1);
      await loadMenuItems();
      const menuTreeResponse = await getMenuTree();
      if (menuTreeResponse && menuTreeResponse.statusCode === 200) {
        setMenuTree(menuTreeResponse.data || []);
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex) || '初始化数据失败');
    } finally {
      stopLoading();
    }
  };

  const loadMenuItems = async () => {
    try {
      const queryParams = {
        page,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          title: searchTerm,
          path: searchTerm,
          id: searchTerm,
          icon: searchTerm
        }
      };
      const res = await queryMenuItems(queryParams);
      if (get(res, 'statusCode') === 200) {
        const data = get(res, 'data', {});
        const records = get(data, 'records', []);
        const total = get(data, 'total', 0);

        setRoutes(Array.isArray(records) ? records : []);
        setTotalPages(total);
        return;
      }
      throw new Error(get(res, 'message'));
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
      setRoutes([]);
      setTotalPages(0);
    }
  };

  const handleSort = async (sortBy: string, sortOrder: string) => {
    setSortBy(sortBy);
    setSortOrder(sortOrder);
    setPage(1);
  };

  const handleExport = async (): Promise<any[]> => {
    try {
      startLoading();
      const queryParams = {
        page: 1,
        pageSize: 999999,
        sortBy,
        sortOrder,
        filters: {
          title: searchTerm,
          path: searchTerm,
          id: searchTerm,
          icon: searchTerm
        }
      };
      const res = await queryMenuItems(queryParams);
      if (get(res, 'statusCode') === 200) {
        const data = get(res, 'data', {});
        const records = get(data, 'records', []);
        return Array.isArray(records) ? records : [];
      }
      return [];
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
      return [];
    } finally {
      stopLoading();
    }
  };

  const handleInput = async (ev: Event) => {
    const target = ev.target as HTMLIonSearchbarElement;
    const value = target.value!.toLowerCase();
    setSearchTerm(value);
    setPage(1);
  };

  const openSingleDeleteAlert = (id: string) => {
    setDeletingRouteId(id);
    setShowSingleDeleteAlert(true);
  };

  const handleDeleteClick = async (id: string) => {
    try {
      startLoading();
      const res = await deleteMenuItem({ id });

      if (get(res, 'statusCode') === 200) {
        setSelectedIds([]);
        await smartRefreshData(); // 智能刷新数据
        await reloadMenuTree(); // 重新加载菜单树

        present({
          message: '路由删除成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: unknown) {
      showAlert(get(ex, 'response.data.message', String(ex)));
    } finally {
      stopLoading();
    }
  };

  const handleBatchDelete = async () => {
    try {
      startLoading();
      const res = await batchDeleteMenuItems({ ids: selectedIds });

      if (get(res, 'statusCode') === 200) {
        setSelectedIds([]);
        await smartRefreshData(); // 智能刷新数据
        await reloadMenuTree(); // 重新加载菜单树

        present({
          message: '批量删除成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  };

  const handleRefresh = async () => {
    setRotate(true);
    setTimeout(() => setRotate(false), 500);
    setPage(1);
    await loadMenuItems();
    await reloadMenuTree(); // 重新加载菜单树
  };

  // 智能刷新数据（不包含loading管理，用于删除操作）
  const smartRefreshData = async () => {
    try {
      const queryParams = {
        page,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          title: searchTerm,
          path: searchTerm,
          id: searchTerm,
          icon: searchTerm
        }
      };
      const res = await queryMenuItems(queryParams);
      if (get(res, 'statusCode') === 200) {
        const data = get(res, 'data', {});
        const newRecords = get(data, 'records', []);
        const newTotal = get(data, 'total', 0);

        // 如果当前页没有数据且不是第一页，则跳到前一页
        if (newRecords.length === 0 && page > 1) {
          const newPage = page - 1;
          setPage(newPage);
          const retryQueryParams = {
            page: newPage,
            pageSize,
            sortBy,
            sortOrder,
            filters: {
              title: searchTerm,
              path: searchTerm,
              id: searchTerm,
              icon: searchTerm
            }
          };
          const retryRes = await queryMenuItems(retryQueryParams);
          if (get(retryRes, 'statusCode') === 200) {
            const retryData = get(retryRes, 'data', {});
            setRoutes(get(retryData, 'records', []) );
            setTotalPages(get(retryData, 'total', 0));
          }
        } else {
          setRoutes(Array.isArray(newRecords) ? newRecords : []);
          setTotalPages(newTotal);
        }
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
      setRoutes([]);
      setTotalPages(0);
    }
  };

  const handleCreateRoute = async () => {
    try {
      startLoading();
      const createData = {
        id: formData.id,
        title: formData.title,
        path: formData.path,
        componentPath: formData.componentPath,
        icon: formData.icon,
        parentId: formData.parentId || '',
        level: formData.level ? Number(formData.level) : undefined,
        order: formData.order ? Number(formData.order) : undefined,
        isActive: formData.isActive
      };

      const res = await createMenuItem(createData);

      if (get(res, 'statusCode') === 200) {
        setIsCreateModalOpen(false);
        setFormData({
          _id: '',
          id: '',
          uid: '',
          title: '',
          path: '',
          componentPath: '',
          icon: '',
          parentId: '',
          level: '',
          order: '',
          isActive: true
        });
        await loadMenuItems(); // 重新加载数据
        await reloadMenuTree(); // 重新加载菜单树

        present({
          message: '路由创建成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  };

  const handleUpdateRoute = async () => {
    try {
      startLoading();
      const updateData = {
        _id: formData._id,
        id: formData.id,
        title: formData.title,
        path: formData.path,
        componentPath: formData.componentPath,
        icon: formData.icon,
        parentId: formData.parentId || '',
        level: formData.level ? Number(formData.level) : undefined,
        order: formData.order ? Number(formData.order) : undefined,
        isActive: formData.isActive
      };

      const res = await updateMenuItem(updateData);

      if (get(res, 'statusCode') === 200) {
        setIsEditModalOpen(false);
        await loadMenuItems(); // 重新加载数据
        await reloadMenuTree(); // 重新加载菜单树

        present({
          message: '路由更新成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  };

  const openEditModal = (route: any) => {
    setCurrentRoute(route);

    // 确保数字字段正确转换
    const formattedRoute = {
      ...route,
      level: route.level !== undefined ? route.level : '',
      order: route.order !== undefined ? route.order : '',
      isActive: route.isActive !== undefined ? route.isActive : true,
      parentId: route.parentId || ''
    };

    setFormData(formattedRoute);
    setWarnings([]);
    setTouched(false);
    setIsEditModalOpen(true);
  };

  const handleWarningData = (data: WarningData) => {
    setWarnings(prev => {
      const filtered = prev.filter(warning => warning.id !== data.id);
      if (data.message) {
        filtered.push({ id: data.id, message: data.message });
      }
      return filtered;
    });
  };

  // 包装 setFormData 以匹配 CustomInput 的 setValue 类型
  const handleSetFormData = (value: string | Record<string, unknown> | null | undefined) => {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      setFormData(value as typeof formData);
    }
  };

  const handleSelectionChange = useCallback((selectedRowIds: string[]) => {
    setSelectedIds(selectedRowIds);
  }, []);

  const getRowId = useCallback((row: any) => row._id || row.id, []);

  const columns: ColumnDef<any>[] = useMemo(() => [
    {
      accessorKey: 'title',
      header: '标题',
      size: 150,
      cell: ({ getValue }) => (
        <IonLabel style={{ maxWidth: '130px', minWidth: '130px', fontSize: '12px' }}>
          {getValue() as string}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'path',
      header: '路由路径',
      size: 200,
      cell: ({ getValue }) => (
        <IonLabel style={{ maxWidth: '180px', minWidth: '180px', fontSize: '12px' }}>
          {getValue() as string}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'componentPath',
      header: '组件路径',
      size: 200,
      cell: ({ getValue }) => (
        <IonLabel style={{ maxWidth: '180px', minWidth: '180px', fontSize: '12px' }}>
          {getValue() as string}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'id',
      header: '路由ID',
      size: 150,
      cell: ({ getValue }) => (
        <IonLabel style={{ maxWidth: '130px', minWidth: '130px', fontSize: '12px' }}>
          {getValue() as string}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'icon',
      header: '图标',
      size: 120,
      cell: ({ getValue }) => (
        <IonLabel style={{ maxWidth: '100px', minWidth: '100px', fontSize: '12px' }}>
          {getValue() as string}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'level',
      header: '层级',
      size: 80,
      cell: ({ getValue }) => (
        <IonLabel style={{
          maxWidth: '60px',
          minWidth: '60px',
          fontSize: '11px',
          color: '#666'
        }}>
          {getValue() as number}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'order',
      header: '排序',
      size: 80,
      cell: ({ getValue }) => (
        <IonLabel style={{
          maxWidth: '60px',
          minWidth: '60px',
          fontSize: '11px',
          color: '#666'
        }}>
          {getValue() as number}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'updateTime',
      header: '更新时间',
      size: 150,
      cell: ({ getValue }) => (
        <IonLabel style={{ maxWidth: '110px', minWidth: '110px', fontSize: '11px' }}>
          {formatDate(getValue() as string, 'YYYY-MM-DD HH:mm')}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'isActive',
      header: '状态',
      size: 80,
      cell: ({ getValue }) => {
        const isActive = getValue() as boolean;
        return (
          <IonLabel style={{
            maxWidth: '60px',
            minWidth: '60px',
            fontSize: '11px',
            color: isActive ? '#52c41a' : '#ff4d4f'
          }}>
            {isActive ? '启用' : '禁用'}
          </IonLabel>
        );
      },
    },
    {
      id: 'actions',
      header: '操作',
      size: 100,
      enableSorting: false,
      cell: ({ row }) => (
        <IonLabel className='route-management-btn-box'>
          <IonButton fill='clear' size='small' className='edit-btn' onClick={() => openEditModal(row.original)}>
            <IonIcon slot='icon-only' icon={createOutline} style={{ fontSize: '16px' }}></IonIcon>
          </IonButton>
          <IonButton fill='clear' size='small' className='delete-btn' onClick={() => openSingleDeleteAlert(row.original._id)}>
            <IonIcon slot='icon-only' icon={trashOutline} style={{ fontSize: '16px' }}></IonIcon>
          </IonButton>
        </IonLabel>
      ),
    },
  ], []);

  const handlePageChange = async (page: number, newPageSize: number) => {
    setPage(page + 1);
    if (newPageSize !== pageSize) {
      dispatch({ type: SETPAGESIZE, data: newPageSize });
    }
  };

  return (
    <div className='route-management-container' ref={containerRef}>
      <div className='search-box'>
        <IonSearchbar
          className='search-input'
          value={searchTerm}
          debounce={1000}
          placeholder='搜索标题、路径、路由ID或图标'
          onIonInput={handleInput}
          showClearButton='always'
        />
        <IonButton
          className={`transparent-btn ${rotate ? 'rotate' : ''}`}
          onClick={handleRefresh}
          shape='round'
          size='small'
        >
          <IonIcon slot='icon-only' icon={refreshOutline} style={{ fontSize: '16px' }}></IonIcon>
        </IonButton>
        <IonButton
          className={`transparent-btn ${showTreeView ? 'active' : ''}`}
          onClick={() => setShowTreeView(!showTreeView)}
          shape='round'
          size='small'
          title={showTreeView ? '切换到表格视图' : '切换到树形视图'}
        >
          <IonIcon slot='icon-only' icon={showTreeView ? listOutline : gitNetworkOutline} style={{ fontSize: '16px' }}></IonIcon>
        </IonButton>
      </div>
      <div className='action-buttons'>
        <IonButton
          className='add-btn'
          onClick={() => {
            setFormData({
              _id: '',
              id: '',
              uid: '',
              title: '',
              path: '',
              componentPath: '',
              icon: '',
              parentId: '',
              level: '',
              order: '',
              isActive: true
            });
            setWarnings([]);
            setTouched(false);
            setIsCreateModalOpen(true);
          }}
          shape='round'
          size='small'
        >
          Create
        </IonButton>
        {selectedIds.length > 0 && routes.length > 0 && (
          <IonButton
            className='delete-batch-btn'
            onClick={() => setShowBatchDeleteAlert(true)}
            shape='round'
            color='danger'
            size='small'
          >
            <IonIcon slot='icon-only' icon={trashOutline} style={{ fontSize: '16px' }}></IonIcon>
            批量删除 ({selectedIds.length})
          </IonButton>
        )}
      </div>
      {showTreeView ? (
        <RouteTree 
          data={menuTree}
          onEdit={openEditModal}
          onDelete={openSingleDeleteAlert}
          onAddChild={handleAddChild}
          onReorder={handleReorder}
          onMoveToParent={handleMoveToParent}
          onCopy={handleCopyNode}
          onRefresh={init}
        />
      ) : (
        <>
          <TanStackTable
            selectedIds={selectedIds}
            data={routes}
            columns={columns}
            showCheckbox={true}
            onSelectionChange={handleSelectionChange}
            getRowId={getRowId}
            enableSorting={true}
            enableFiltering={false}
            enablePagination={false}
            onSort={handleSort}
            enableExcelExport={true}
            excelFileName='路由管理数据'
            onExport={handleExport}
          />

          <ReactPaginate
            key={`pagination-${totalPages}`}
            className='mg-t-10'
            initialPage={page}
            totalPages={totalPages}
            initPageSize={pageSize}
            onPageChange={handlePageChange}
            pageSizeOptions={[1, 5, 10, 15, 20]}
          />
        </>
      )}

      {/* 创建路由模态框 */}
      <IonModal className='route-modal' isOpen={isCreateModalOpen} onDidDismiss={() => {
        setIsCreateModalOpen(false);
        setWarnings([]);
        setTouched(false);
      }}>
        <IonContent className='ion-padding'>
          <div className='route-input-box'>
            <h2 className='create-route-title'>创建路由</h2>
            <CustomInput
              id='id'
              type='text'
              label='路由ID'
              labelPlacement='floating'
              form={formData}
              value={formData.id}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入路由ID'
            />
            <CustomInput
              id='title'
              type='text'
              label='标题'
              labelPlacement='floating'
              form={formData}
              value={formData.title}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入标题'
            />
            <CustomInput
              id='path'
              type='text'
              label='路由路径'
              labelPlacement='floating'
              form={formData}
              value={formData.path}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入路径'
            />
            <CustomInput
              id='componentPath'
              type='text'
              label='组件路径'
              labelPlacement='floating'
              form={formData}
              value={formData.componentPath}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入组件路径'
            />
            <CustomInput
              id='icon'
              type='text'
              label='图标'
              labelPlacement='floating'
              form={formData}
              value={formData.icon}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              placeholder='图标名称（可选）'
            />
            <CustomInput
              id='parentId'
              type='text'
              label='父级ID'
              labelPlacement='floating'
              form={formData}
              value={formData.parentId || ''}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              placeholder='如果是顶级路由可留空'
            />
            <CustomInput
              id='level'
              type='number'
              label='层级'
              labelPlacement='floating'
              form={formData}
              value={formData.level?.toString() || ''}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              placeholder='层级（可选）'
            />
            <CustomInput
              id='order'
              type='number'
              label='排序'
              labelPlacement='floating'
              form={formData}
              value={formData.order?.toString() || ''}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              placeholder='排序（可选）'
            />
            <Toggle
              label='启用'
              required={true}
              checked={formData.isActive}
              onChange={(checked) => setFormData({ ...formData, isActive: checked })}
            />
          </div>
        </IonContent>
        <IonFooter className='ion-padding'>
          <IonButton
            className='orange-btn'
            onClick={handleCreateRoute}
            size='default'
            disabled={!formData.id?.trim() || !formData.title?.trim() || !formData.path?.trim() || !formData.componentPath?.trim()}
          >
            创建
          </IonButton>
          <IonButton
            className='white-btn mg-t-10'
            fill='clear'
            expand='block'
            onClick={() => {
              setIsCreateModalOpen(false);
              setWarnings([]);
              setTouched(false);
            }}
            size='default'
          >
            取消
          </IonButton>
        </IonFooter>
      </IonModal>

      {/* 编辑路由模态框 */}
      <IonModal className='route-modal' isOpen={isEditModalOpen} onDidDismiss={() => {
        setIsEditModalOpen(false);
        setWarnings([]);
        setTouched(false);
      }}>
        <IonContent className='ion-padding'>
          <div className='route-input-box'>
            <h2 className='create-route-title'>编辑路由</h2>
            <CustomInput
              id='id'
              type='text'
              label='路由ID'
              labelPlacement='floating'
              form={formData}
              value={formData.id}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入路由ID'
            />
            <CustomInput
              id='title'
              type='text'
              label='标题'
              labelPlacement='floating'
              form={formData}
              value={formData.title}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入标题'
            />
            <CustomInput
              id='path'
              type='text'
              label='路由路径'
              labelPlacement='floating'
              form={formData}
              value={formData.path}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入路径'
            />
            <CustomInput
              id='componentPath'
              type='text'
              label='组件路径'
              labelPlacement='floating'
              form={formData}
              value={formData.componentPath}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入组件路径'
            />
            <CustomInput
              id='icon'
              type='text'
              label='图标'
              labelPlacement='floating'
              form={formData}
              value={formData.icon}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              placeholder='图标名称（可选）'
            />
            <CustomInput
              id='parentId'
              type='text'
              label='父级ID'
              labelPlacement='floating'
              form={formData}
              value={formData.parentId || ''}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              placeholder='如果是顶级路由可留空'
            />
            <CustomInput
              id='level'
              type='number'
              label='层级'
              labelPlacement='floating'
              form={formData}
              value={formData.level?.toString() || ''}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              placeholder='层级（可选）'
            />
            <CustomInput
              id='order'
              type='number'
              label='排序'
              labelPlacement='floating'
              form={formData}
              value={formData.order?.toString() || ''}
              setValue={handleSetFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              placeholder='排序（可选）'
            />
            <Toggle
              label='状态'
              required={true}
              checked={formData.isActive}
              onChange={(checked) => setFormData({ ...formData, isActive: checked })}
            />
          </div>
        </IonContent>
        <IonFooter className='ion-padding'>
          <IonButton
            className='orange-btn'
            onClick={handleUpdateRoute}
            size='default'
            disabled={!formData.id?.trim() || !formData.title?.trim() || !formData.path?.trim() || !formData.componentPath?.trim()}
          >
            更新
          </IonButton>
          <IonButton
            className='white-btn mg-t-10'
            fill='clear'
            expand='block'
            onClick={() => {
              setIsEditModalOpen(false);
              setWarnings([]);
              setTouched(false);
            }}
            size='default'
          >
            取消
          </IonButton>
        </IonFooter>
      </IonModal>

      {/* 删除确认对话框 */}
      <IonAlert
        isOpen={showSingleDeleteAlert}
        onDidDismiss={() => setShowSingleDeleteAlert(false)}
        header={'确认删除'}
        message={'确定要删除这个路由吗？'}
        buttons={[
          {
            text: '取消',
            role: 'cancel'
          },
          {
            text: '删除',
            handler: () => handleDeleteClick(deletingRouteId)
          }
        ]}
      />

      {/* 批量删除确认对话框 */}
      <IonAlert
        isOpen={showBatchDeleteAlert}
        onDidDismiss={() => setShowBatchDeleteAlert(false)}
        header={'确认批量删除'}
        message={`确定要删除选中的 ${selectedIds.length} 个路由吗？`}
        buttons={[
          {
            text: '取消',
            role: 'cancel'
          },
          {
            text: '删除',
            handler: () => handleBatchDelete()
          }
        ]}
      />
    </div>
  );
};

export default RouteManagement; 