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
import RadioGroup from '@/components/radio-group';
import { formatDate } from '@/utils/common';
import ReactPaginate from '@/components/pagination';
import TanStackTable from '@/components/react-table';
import CustomInput from '@/components/custom-input';
import RouteTree from '@/components/route-tree';
import { RouteTreeNode } from '@/types/RouteTree';
import { STATUS_OPTIONS } from '@/types/statusOptions';
import { SETPAGESIZE } from '@/redux/type';
import {
  queryMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  batchDeleteMenuItems,
  seedDefaultMenuItems,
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
  const [showCreateDefaultMenuAlert, setShowCreateDefaultMenuAlert] = useState(false);
  const [menuTree, setMenuTree] = useState<any[]>([]);
  const [showTreeView, setShowTreeView] = useState(true);

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    loadMenuItems();
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);

  // 重新加载菜单树的通用函数
  const reloadMenuTree = async () => {
    try {
      const menuTreeResponse = await getMenuTree();
      if (menuTreeResponse && menuTreeResponse.statusCode === 200) {
        setMenuTree(menuTreeResponse.data || []);
      }
    } catch (error) {
      console.error('重新加载菜单树失败:', error);
    }
  };

  // 处理添加子节点
  const handleAddChild = (parentNode: RouteTreeNode) => {
    // 计算下一个排序号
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

  // 处理拖拽排序
  const handleReorder = async (draggedNode: RouteTreeNode, targetNode: RouteTreeNode, position: 'before' | 'after') => {
    try {
      startLoading();
      
      // 获取同级所有节点并按当前排序排序
      let siblings: RouteTreeNode[] = [];
      if (draggedNode.parentId === '') {
        // 根节点
        siblings = menuTree.filter(node => node.parentId === '').sort((a: RouteTreeNode, b: RouteTreeNode) => a.order - b.order);
      } else {
        // 子节点 - 需要从菜单树中找到父节点
        const findNodeInTree = (nodes: RouteTreeNode[], nodeId: string): RouteTreeNode | null => {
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
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', '排序更新失败'));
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
      console.log('menuTree', menuTreeResponse);
      if (menuTreeResponse && menuTreeResponse.statusCode === 200) {
        setMenuTree(menuTreeResponse.data || []);
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', '初始化数据失败'));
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
    } catch (ex: any) {
      showAlert(ex);
      setRoutes([]);
      setTotalPages(0);
    }
  };

  const handleSort = async (sortBy: string, sortOrder: string) => {
    setSortBy(sortBy);
    setSortOrder(sortOrder);
    setPage(1);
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
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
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
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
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
            setRoutes(Array.isArray(get(retryData, 'records', [])) ? get(retryData, 'records', []) : []);
            setTotalPages(get(retryData, 'total', 0));
          }
        } else {
          setRoutes(Array.isArray(newRecords) ? newRecords : []);
          setTotalPages(newTotal);
        }
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: any) {
      showAlert(ex);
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
    } catch (ex: any) {
      showAlert(ex);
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
    } catch (ex: any) {
      showAlert(ex);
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

  const handleWarningData = (id: string, message: string) => {
    setWarnings(prev => {
      const filtered = prev.filter(warning => warning.id !== id);
      if (message) {
        filtered.push({ id, message });
      }
      return filtered;
    });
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
      header: '路径',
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

  const handleSeedDefaultMenuItems = async () => {
    try {
      startLoading();
      const res = await seedDefaultMenuItems();

      if (get(res, 'statusCode') === 200) {
        await loadMenuItems(); // 重新加载数据
        await reloadMenuTree(); // 重新加载菜单树

        present({
          message: '默认菜单创建成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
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
        <IonButton
          className='seed-btn'
          onClick={() => setShowCreateDefaultMenuAlert(true)}
          shape='round'
          size='small'
          fill='outline'
          style={{ marginLeft: '10px' }}
        >
          Generate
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
              setValue={setFormData}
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
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入标题'
            />
            <CustomInput
              id='path'
              type='text'
              label='路径'
              labelPlacement='floating'
              form={formData}
              value={formData.path}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入路径'
            />
            <CustomInput
              id='icon'
              type='text'
              label='图标'
              labelPlacement='floating'
              form={formData}
              value={formData.icon}
              setValue={setFormData}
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
              setValue={setFormData}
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
              setValue={setFormData}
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
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              placeholder='排序（可选）'
            />
            <RadioGroup
              label='状态'
              required={true}
              value={formData.isActive ? 'active' : 'inactive'}
              onChange={(value) => setFormData({ ...formData, isActive: value === 'active' })}
              options={STATUS_OPTIONS}
            />
          </div>
        </IonContent>
        <IonFooter className='ion-padding'>
          <IonButton
            className='orange-btn'
            onClick={handleCreateRoute}
            size='default'
            disabled={!formData.id?.trim() || !formData.title?.trim() || !formData.path?.trim()}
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
              setValue={setFormData}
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
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入标题'
            />
            <CustomInput
              id='path'
              type='text'
              label='路径'
              labelPlacement='floating'
              form={formData}
              value={formData.path}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入路径'
            />
            <CustomInput
              id='icon'
              type='text'
              label='图标'
              labelPlacement='floating'
              form={formData}
              value={formData.icon}
              setValue={setFormData}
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
              setValue={setFormData}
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
              setValue={setFormData}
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
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              placeholder='排序（可选）'
            />
            <RadioGroup
              label='状态'
              required={true}
              value={formData.isActive ? 'active' : 'inactive'}
              onChange={(value) => setFormData({ ...formData, isActive: value === 'active' })}
              options={STATUS_OPTIONS}
            />
          </div>
        </IonContent>
        <IonFooter className='ion-padding'>
          <IonButton
            className='orange-btn'
            onClick={handleUpdateRoute}
            size='default'
            disabled={!formData.id?.trim() || !formData.title?.trim() || !formData.path?.trim()}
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

      {/* 创建默认菜单确认弹窗 */}
      <IonAlert
        isOpen={showCreateDefaultMenuAlert}
        onDidDismiss={() => setShowCreateDefaultMenuAlert(false)}
        header='确认创建默认菜单'
        message='您确定要创建默认菜单项吗？此操作将添加系统预设的菜单结构。'
        buttons={[
          {
            text: '取消',
            role: 'cancel',
            handler: () => setShowCreateDefaultMenuAlert(false)
          },
          {
            text: '确认',
            role: 'confirm',
            handler: () => {
              setShowCreateDefaultMenuAlert(false);
              handleSeedDefaultMenuItems();
            },
          },
        ]}
      />
    </div>
  );
};

export default RouteManagement; 