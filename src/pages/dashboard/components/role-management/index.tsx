import { get } from 'lodash';
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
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
import { refreshOutline, trashOutline, createOutline, keyOutline } from 'ionicons/icons';
import { ColumnDef } from '@tanstack/react-table';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import Toggle from '@/components/toggle';
import { formatDate } from '@/utils/common';
import ReactPaginate from '@/components/pagination';
import TanStackTable from '@/components/react-table';
import CustomInput from '@/components/custom-input';
import { SETPAGESIZE } from '@/redux/type';
import {
  queryRoles,
  createRole,
  updateRole,
  deleteRole,
  batchDeleteRoles
} from '@/api/role';

const RoleManagement: React.FC = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const pageSize = useSelector((state: any) => state.pageSize);
  const containerRef = useRef<HTMLDivElement>(null);
  const { startLoading, stopLoading } = useLoading();
  const [containerHeight, setContainerHeight] = useState<string>('calc(100vh - 200px)');
  const { showAlert } = useAlert();
  const [roles, setRoles] = useState<any[]>([]);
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
  const [formData, setFormData] = useState<any>({
    id: '',
    roleName: '',
    roleCode: '',
    description: '',
    status: 'active'
  });
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [showBatchDeleteAlert, setShowBatchDeleteAlert] = useState(false);
  const [showSingleDeleteAlert, setShowSingleDeleteAlert] = useState(false);
  const [deletingRoleId, setDeletingRoleId] = useState<string>('');

  // 动态设置容器高度，确保DOM尺寸正确
  useEffect(() => {
    const updateContainerHeight = () => {
      const dynamicHeight = document.documentElement.style.getPropertyValue('--dynamic-height');
      if (dynamicHeight) {
        setContainerHeight(`calc(${dynamicHeight} - 40px)`);
      } else {
        // 如果CSS变量未设置，使用窗口高度作为备选
        const windowHeight = window.innerHeight;
        setContainerHeight(`calc(${windowHeight}px - 40px)`);
      }
    };

    // 延迟初始设置，确保DOM完全加载
    const initialTimer = setTimeout(() => {
      updateContainerHeight();
    }, 200);

    // 监听窗口大小变化
    const handleResize = () => {
      setTimeout(updateContainerHeight, 100); // 延迟执行确保CSS变量已更新
    };

    window.addEventListener('resize', handleResize);

    // 使用MutationObserver监听CSS变量变化
    const observer = new MutationObserver(() => {
      updateContainerHeight();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style']
    });

    return () => {
      clearTimeout(initialTimer);
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, []);

  // 标记是否是首次加载
  const isInitialMount = useRef(true);
  const loadRolesCallCount = useRef(0);

  useEffect(() => {
    console.log('🔄 RoleManagement - useEffect [page, pageSize, sortBy, sortOrder, searchTerm] triggered');
    console.log('📊 Values:', { page, pageSize, sortBy, sortOrder, searchTerm, isInitialMount: isInitialMount.current });
    
    // 首次加载时跳过，因为 init() 会处理
    if (isInitialMount.current) {
      isInitialMount.current = false;
      console.log('⏭️ Skipping loadRoles - initial mount');
      return;
    }
    
    console.log('✅ Calling loadRoles from useEffect');
    // 后续变化时才调用 loadRoles
    loadRoles();
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);

  useEffect(() => {
    console.log('🎯 RoleManagement - Component mounted, calling init()');
    // 组件挂载时调用 init，只调用一次
    init();
    
    return () => {
      console.log('🎯 RoleManagement - Component unmounted');
    };
  }, []);

  const init = async () => {
    try {
      console.log('🚀 init() called');
      startLoading();
      // 直接调用 loadRoles，不改变 page（避免触发上面的 useEffect）
      await loadRoles();
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message'));
    } finally {
      stopLoading();
    }
  };

  const loadRoles = async () => {
    loadRolesCallCount.current++;
    console.log(`📡 loadRoles() called - Call #${loadRolesCallCount.current}`);
    console.trace('📡 Call stack:');
    
    try {
      const queryParams = {
        page,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          roleName: searchTerm,
          roleCode: searchTerm,
          description: searchTerm
        }
      };
      const res = await queryRoles(queryParams);

      if (get(res, 'statusCode') === 200) {
        const data = get(res, 'data', {});
        const records = get(data, 'records', []);
        const total = get(data, 'total', 0);

        setRoles(Array.isArray(records) ? records : []);
        setTotalPages(total);
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: any) {
      showAlert(ex);
      setRoles([]);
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
          roleName: searchTerm,
          roleCode: searchTerm,
          description: searchTerm
        }
      };
      const res = await queryRoles(queryParams);

      if (get(res, 'statusCode') === 200) {
        const data = get(res, 'data', {});
        const records = get(data, 'records', []);
        return Array.isArray(records) ? records : [];
      }
      return [];
    } catch (ex: any) {
      showAlert(ex);
      return [];
    } finally {
      stopLoading();
    }
  };

  const handlePageChange = async (page: number, newPageSize: number) => {
    setPage(page + 1);
    if (newPageSize !== pageSize) {
      dispatch({ type: SETPAGESIZE, data: newPageSize });
    }
  };

  // 添加debounce优化搜索
  const handleInput = async (ev: Event) => {
    const target = ev.target as HTMLIonSearchbarElement;
    const value = target.value!.toLowerCase();
    setSearchTerm(value);
    setPage(1);
  };

  const openSingleDeleteAlert = (id: string) => {
    setDeletingRoleId(id);
    setShowSingleDeleteAlert(true);
  };

  const handleDeleteClick = async (id: string) => {
    try {
      startLoading();
      const res = await deleteRole({ id });

      if (get(res, 'statusCode') === 200) {
        setSelectedIds([]);
        await smartRefreshData(); // 智能刷新数据

        present({
          message: '角色删除成功',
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

  const handleBatchDelete = async () => {
    try {
      startLoading();
      const res = await batchDeleteRoles({ ids: selectedIds });

      if (get(res, 'statusCode') === 200) {
        setSelectedIds([]);
        await smartRefreshData(); // 智能刷新数据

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
      showAlert(ex);
    } finally {
      stopLoading();
    }
  };

  const handleRefresh = async () => {
    setRotate(true);
    setTimeout(() => setRotate(false), 500);
    setPage(1);
    await loadRoles();
  };

  // 智能刷新 - 删除后保持当前页码，如果当前页没有数据则跳到前一页
  const handleSmartRefresh = async () => {
    try {
      startLoading();
      const queryParams = {
        page,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          roleName: searchTerm,
          roleCode: searchTerm,
          description: searchTerm
        }
      };
      const res = await queryRoles(queryParams);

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
              roleName: searchTerm,
              roleCode: searchTerm,
              description: searchTerm
            }
          };
          const retryRes = await queryRoles(retryQueryParams);
          if (get(retryRes, 'statusCode') === 200) {
            const retryData = get(retryRes, 'data', {});
            setRoles(get(retryData, 'records', []));
            setTotalPages(get(retryData, 'total', 0));
          }
        } else {
          setRoles(Array.isArray(newRecords) ? newRecords : []);
          setTotalPages(newTotal);
        }
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: any) {
      showAlert(ex);
      setRoles([]);
      setTotalPages(0);
    } finally {
      stopLoading();
    }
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
          roleName: searchTerm,
          roleCode: searchTerm,
          description: searchTerm
        }
      };
      const res = await queryRoles(queryParams);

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
              roleName: searchTerm,
              roleCode: searchTerm,
              description: searchTerm
            }
          };
          const retryRes = await queryRoles(retryQueryParams);
          if (get(retryRes, 'statusCode') === 200) {
            const retryData = get(retryRes, 'data', {});
            setRoles(get(retryData, 'records', []));
            setTotalPages(get(retryData, 'total', 0));
          }
        } else {
          setRoles(Array.isArray(newRecords) ? newRecords : []);
          setTotalPages(newTotal);
        }
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: any) {
      showAlert(ex);
      setRoles([]);
      setTotalPages(0);
    }
  };

  const handleCreateRole = async () => {
    try {
      startLoading();
      const createData = {
        roleName: formData.roleName,
        roleCode: formData.roleCode,
        description: formData.description,
        status: formData.status
      };

      const res = await createRole(createData);

      if (get(res, 'statusCode') === 200) {
        setIsCreateModalOpen(false);
        resetFormData();
        await loadRoles(); // 重新加载数据

        present({
          message: '角色创建成功',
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

  const handleUpdateRole = async () => {
    try {
      startLoading();
      const updateData = {
        id: formData.id,
        roleName: formData.roleName,
        roleCode: formData.roleCode,
        description: formData.description,
        status: formData.status
      };

      const res = await updateRole(updateData);

      if (get(res, 'statusCode') === 200) {
        setIsEditModalOpen(false);
        await loadRoles(); // 重新加载数据

        present({
          message: '角色更新成功',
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

  // 打开权限分配页面
  const openPermissionPage = (role: any) => {
    history.push(`/dashboard/role-permission-assign?roleId=${role.id}`);
  };

  const openEditModal = (role: any) => {
    setFormData({
      id: role.id,
      roleName: role.roleName,
      roleCode: role.roleCode,
      description: role.description,
      status: role.status
    });
    setWarnings([]);
    setTouched(false);
    setIsEditModalOpen(true);
  };

  const resetFormData = () => {
    setFormData({
      id: '',
      roleName: '',
      roleCode: '',
      description: '',
      status: 'active'
    });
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

  const getRowId = useCallback((row: any) => row.id || row._id, []);



  const getPermissionDisplayText = (role: any) => {
    const apiPermissions = role.apiPermissions || [];
    const routePermissions = role.routePermissions || [];

    if (apiPermissions.length === 0 && routePermissions.length === 0) {
      return '无权限';
    }

    const displayText = [];
    if (apiPermissions.length > 0) {
      displayText.push(`API权限: ${apiPermissions.length}个`);
    }
    if (routePermissions.length > 0) {
      displayText.push(`路由权限: ${routePermissions.length}个`);
    }

    return displayText.join(', ');
  };

  const columns: ColumnDef<any>[] = useMemo(() => [
    {
      accessorKey: 'roleName',
      header: '角色名称',
      size: 120,
      cell: ({ getValue }) => (
        <IonLabel style={{ maxWidth: '100px', minWidth: '100px', fontSize: '12px' }}>
          {getValue() as string}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'roleCode',
      header: '角色编码',
      size: 100,
      cell: ({ getValue }) => (
        <IonLabel style={{ maxWidth: '80px', minWidth: '80px', fontSize: '12px' }}>
          {getValue() as string}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'description',
      header: '描述',
      size: 200,
      cell: ({ getValue }) => (
        <IonLabel style={{ maxWidth: '180px', minWidth: '180px', fontSize: '12px' }}>
          {getValue() as string}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'apiPermissions',
      header: '权限',
      size: 250,
      enableSorting: false,
      cell: ({ row }) => {
        const permissionText = getPermissionDisplayText(row.original);
        return (
          <IonLabel style={{
            maxWidth: '230px',
            minWidth: '230px',
            fontSize: '11px',
            wordBreak: 'break-word'
          }}>
            {permissionText}
          </IonLabel>
        );
      },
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
      accessorKey: 'status',
      header: '状态',
      size: 80,
      cell: ({ getValue }) => {
        const status = getValue() as string;
        return (
          <IonLabel style={{
            maxWidth: '60px',
            minWidth: '60px',
            fontSize: '11px',
            color: status === 'active' ? '#52c41a' : '#ff4d4f'
          }}>
            {status === 'active' ? '启用' : '禁用'}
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
        <IonLabel className='role-management-btn-box'>
          <IonButton fill='clear' size='small' className='edit-btn' onClick={() => openEditModal(row.original)}>
            <IonIcon slot='icon-only' icon={createOutline} style={{ fontSize: '16px' }}></IonIcon>
          </IonButton>
          <IonButton fill='clear' size='small' className='permission-btn' onClick={() => openPermissionPage(row.original)}>
            <IonIcon slot='icon-only' icon={keyOutline} style={{ fontSize: '16px' }}></IonIcon>
          </IonButton>
          <IonButton fill='clear' size='small' className='delete-btn' onClick={() => openSingleDeleteAlert(row.original.id)}>
            <IonIcon slot='icon-only' icon={trashOutline} style={{ fontSize: '16px' }}></IonIcon>
          </IonButton>
        </IonLabel>
      ),
    },
  ], []);

  return (
    <div className='role-management-container' ref={containerRef} style={{ height: containerHeight }}>
      <div className='search-box'>
        <IonSearchbar
          className='search-input'
          value={searchTerm}
          debounce={1000}
          placeholder='搜索角色名称、编码或描述'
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
      </div>
      <div className='action-buttons'>
        <IonButton
          className='add-btn'
          onClick={() => {
            resetFormData();
            setWarnings([]);
            setTouched(false);
            setIsCreateModalOpen(true);
          }}
          shape='round'
          size='small'
        >
          Create
        </IonButton>
        {selectedIds.length > 0 && roles.length > 0 && (
          <IonButton
            className='delete-batch-btn'
            onClick={() => setShowBatchDeleteAlert(true)}
            shape='round'
            color='danger'
            size='small'
          >
            <IonIcon slot='icon-only' icon={trashOutline} style={{ fontSize: '16px' }}></IonIcon>
            Batch Delete ({selectedIds.length})
          </IonButton>
        )}
      </div>
      <div style={{ minHeight: '400px' }}>
        <TanStackTable
          selectedIds={selectedIds}
          data={roles}
          columns={columns}
          showCheckbox={true}
          onSelectionChange={handleSelectionChange}
          getRowId={getRowId}
          enableSorting={true}
          enableFiltering={false}
          enablePagination={false}
          onSort={handleSort}
          enableExcelExport={true}
          excelFileName='角色管理数据'
          onExport={handleExport}
        />
      </div>

      <ReactPaginate
        key={`pagination-${totalPages}`}
        className='mg-t-10'
        initialPage={page}
        totalPages={totalPages}
        initPageSize={pageSize}
        onPageChange={handlePageChange}
        pageSizeOptions={[1, 5, 10, 15, 20]}
      />

      {/* 创建角色模态框 */}
      <IonModal className='add-role-modal' isOpen={isCreateModalOpen} onDidDismiss={() => {
        setIsCreateModalOpen(false);
        setWarnings([]);
        setTouched(false);
      }}>
        <IonContent className='ion-padding'>
          <div className='role-input-box'>
            <h2>创建角色</h2>
            <CustomInput
              id='roleName'
              type='text'
              label='角色名称'
              labelPlacement='floating'
              form={formData}
              value={formData.roleName}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入角色名称'
            />
            <CustomInput
              id='roleCode'
              type='text'
              label='角色编码'
              labelPlacement='floating'
              form={formData}
              value={formData.roleCode}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入角色编码'
            />
            <Toggle
              label='启用'
              required={true}
              checked={formData.status === 'active'}
              onChange={(checked) => setFormData({ ...formData, status: checked ? 'active' : 'inactive' })}
            />
            <CustomInput
              id='description'
              type='text'
              label='描述'
              labelPlacement='floating'
              form={formData}
              value={formData.description}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              requiredMessage='请输入描述'
            />
          </div>
        </IonContent>
        <IonFooter className='ion-padding'>
          <IonButton
            className='orange-btn'
            onClick={handleCreateRole}
            size='default'
            disabled={!formData.roleName?.trim() || !formData.roleCode?.trim()}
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

      {/* 编辑角色模态框 */}
      <IonModal className='add-role-modal' isOpen={isEditModalOpen} onDidDismiss={() => {
        setIsEditModalOpen(false);
        setWarnings([]);
        setTouched(false);
      }}>
        <IonContent className='ion-padding'>
          <div className='role-input-box'>
            <h2>编辑角色</h2>
            <CustomInput
              id='roleName'
              type='text'
              label='角色名称'
              labelPlacement='floating'
              form={formData}
              value={formData.roleName}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入角色名称'
            />
            <CustomInput
              id='roleCode'
              type='text'
              label='角色编码'
              labelPlacement='floating'
              form={formData}
              value={formData.roleCode}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              required={true}
              requiredMessage='请输入角色编码'
            />
            <Toggle
              label='启用'
              required={true}
              checked={formData.status === 'active'}
              onChange={(checked) => setFormData({ ...formData, status: checked ? 'active' : 'inactive' })}
            />
            <CustomInput
              id='description'
              type='text'
              label='描述'
              labelPlacement='floating'
              form={formData}
              value={formData.description}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              requiredMessage='请输入描述'
            />
          </div>
        </IonContent>
        <IonFooter className='ion-padding'>
          <IonButton
            className='orange-btn'
            onClick={handleUpdateRole}
            size='default'
            disabled={!formData.roleName?.trim() || !formData.roleCode?.trim()}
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
        message={'确定要删除这个角色吗？'}
        buttons={[
          {
            text: '取消',
            role: 'cancel'
          },
          {
            text: '删除',
            handler: () => handleDeleteClick(deletingRoleId)
          }
        ]}
      />

      {/* 批量删除确认对话框 */}
      <IonAlert
        isOpen={showBatchDeleteAlert}
        onDidDismiss={() => setShowBatchDeleteAlert(false)}
        header={'确认批量删除'}
        message={`确定要删除选中的 ${selectedIds.length} 个角色吗？`}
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

export default RoleManagement; 