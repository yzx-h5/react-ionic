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
  IonCheckbox,
  IonItem,
} from '@ionic/react';
import { refreshOutline, trashOutline, createOutline, keyOutline } from 'ionicons/icons';
import { ColumnDef } from '@tanstack/react-table';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import RadioGroup from '@/components/radio-group';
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
  batchDeleteRoles,
  assignRolePermissions
} from '@/api/role';
import { findAllMenuItems } from '@/api/menu-item';
import { findAllApi } from '@/api/api';
import { getAllPermissions } from '@/api/user-role';

// Radio Group 选项定义
const STATUS_OPTIONS = [
  { value: 'active', label: '启用' },
  { value: 'inactive', label: '禁用' }
];

const RoleManagement: React.FC = () => {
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
  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  const [formData, setFormData] = useState<any>({
    id: '',
    roleName: '',
    roleCode: '',
    description: '',
    status: 'active'
  });
  const [permissionData, setPermissionData] = useState<any>({
    roleId: '',
    roleName: '',
    apiPermissions: [],
    routePermissions: []
  });
  const [apiPermissionSearch, setApiPermissionSearch] = useState('');
  const [routePermissionSearch, setRoutePermissionSearch] = useState('');
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [showBatchDeleteAlert, setShowBatchDeleteAlert] = useState(false);
  const [showSingleDeleteAlert, setShowSingleDeleteAlert] = useState(false);
  const [deletingRoleId, setDeletingRoleId] = useState<string>('');

  // 动态获取的权限列表
  const [availableApiPermissions, setAvailableApiPermissions] = useState<string[]>([]);
  const [availableRoutePermissions, setAvailableRoutePermissions] = useState<string[]>([]);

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

  useEffect(() => {
    init();
    // 初始加载一次权限数据，显示错误提示
    loadPermissions(true).catch(error => {
      console.error('初始权限数据加载失败:', error);
    });
  }, []);

  useEffect(() => {
    loadRoles();
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);

  const init = async () => {
    try {
      startLoading();
      setPage(1);
      await loadRoles();
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message'));
    } finally {
      stopLoading();
    }
  };

  // 加载权限数据
  const loadPermissions = async (showErrorToast: boolean = false) => {
    try {
      let menuLoaded = false;
      let apiLoaded = false;

      // 获取所有菜单项作为路由权限
      try {
        const menuRes = await findAllMenuItems();
        if (get(menuRes, 'statusCode') === 200) {
          const menuData = get(menuRes, 'data', []);
          const routes: string[] = menuData
            .filter((item: any) => item.path && item.path.trim() !== '')
            .map((item: any) => item.path as string)
            .filter((path: string) => path !== '/');
          setAvailableRoutePermissions([...new Set(routes)].sort());
          menuLoaded = true;
        }
      } catch (error) {
        console.error('加载菜单权限失败:', error);
      }

      // 获取所有API配置作为API权限
      try {
        const res = await findAllApi();
        if (get(res, 'statusCode') === 200) {
          const apiData = get(res, 'data.records', []);
          const apiPermissions: string[] = apiData
            .filter((item: any) => item.key && item.key.trim() !== '')
            .map((item: any) => item.key as string);
          setAvailableApiPermissions([...new Set(apiPermissions)].sort());
          apiLoaded = true;
        }
      } catch (error) {
        console.error('加载API权限失败:', error);
      }

      // 备用方案：如果上面的API返回空数据或失败，尝试获取所有权限
      if (!menuLoaded || !apiLoaded) {
        try {
          const permissionRes = await getAllPermissions();
          if (get(permissionRes, 'statusCode') === 200) {
            const permissionData = get(permissionRes, 'data', {});
            const apiPerms = get(permissionData, 'apiPermissions', []);
            const routePerms = get(permissionData, 'routePermissions', []);

            if (!apiLoaded && apiPerms.length > 0) {
              setAvailableApiPermissions((apiPerms as string[]).sort());
              console.log('从备用API加载API权限成功:', apiPerms.length, '个权限');
            }
            if (!menuLoaded && routePerms.length > 0) {
              setAvailableRoutePermissions((routePerms as string[]).sort());
              console.log('从备用API加载路由权限成功:', routePerms.length, '个权限');
            }
          }
        } catch (error) {
          console.error('备用权限加载失败:', error);
        }
      }

      // 如果所有API都失败，根据参数决定是否显示错误提示
      if (!menuLoaded && !apiLoaded) {
        console.error('所有权限API都加载失败，将使用现有权限数据');
        if (showErrorToast) {
          present({
            message: '权限数据加载失败，请检查网络连接',
            duration: 2000,
            color: 'warning',
            position: 'top',
            animated: true
          });
        }
      }
    } catch (ex: any) {
      console.error('加载权限数据失败:', ex);
      if (showErrorToast) {
        present({
          message: '权限数据加载失败，请检查网络连接',
          duration: 2000,
          color: 'warning',
          position: 'top',
          animated: true
        });
      }
    }
  };

  const loadRoles = async () => {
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

  // 打开权限分配模态框
  const openPermissionModal = async (role: any) => {
    setPermissionData({
      roleId: role.id,
      roleName: role.roleName,
      apiPermissions: role.apiPermissions || [],
      routePermissions: role.routePermissions || []
    });
    // 重置搜索状态
    setApiPermissionSearch('');
    setRoutePermissionSearch('');
    setIsPermissionModalOpen(true);

    // 每次打开弹窗时重新加载权限数据
    try {
      startLoading();
      await loadPermissions(false); // 不显示默认错误提示
    } catch (error) {
      console.error('加载权限数据失败:', error);
      // 如果加载失败，使用toast提示用户
      present({
        message: '权限数据加载失败，显示当前可用权限',
        duration: 2000,
        color: 'warning',
        position: 'top',
        animated: true
      });
    } finally {
      stopLoading();
    }
  };

  // 获取所有路由权限（包括数据库中存在但不在预定义列表中的权限）
  const getAllRoutePermissions = () => {
    const existingPermissions = permissionData.routePermissions || [];
    const allPermissions = [...new Set([...availableRoutePermissions, ...existingPermissions])];
    return allPermissions.sort();
  };

  // 获取所有API权限（包括数据库中存在但不在预定义列表中的权限）
  const getAllApiPermissions = () => {
    const existingPermissions = permissionData.apiPermissions || [];
    const allPermissions = [...new Set([...availableApiPermissions, ...existingPermissions])];
    return allPermissions.sort();
  };

  // 获取过滤后的API权限
  const getFilteredApiPermissions = () => {
    const allPermissions = getAllApiPermissions();
    if (!apiPermissionSearch.trim()) {
      return allPermissions;
    }
    const searchTerm = apiPermissionSearch.toLowerCase();
    return allPermissions.filter(permission =>
      permission.toLowerCase().includes(searchTerm)
    );
  };

  // 获取过滤后的路由权限
  const getFilteredRoutePermissions = () => {
    const allPermissions = getAllRoutePermissions();
    if (!routePermissionSearch.trim()) {
      return allPermissions;
    }
    const searchTerm = routePermissionSearch.toLowerCase();
    return allPermissions.filter(permission =>
      permission.toLowerCase().includes(searchTerm)
    );
  };

  // 处理权限分配
  const handleAssignPermissions = async () => {
    try {
      startLoading();
      const assignData = {
        roleId: permissionData.roleId,
        apiPermissions: permissionData.apiPermissions,
        routePermissions: permissionData.routePermissions
      };

      const res = await assignRolePermissions(assignData);

      if (get(res, 'statusCode') === 200) {
        setIsPermissionModalOpen(false);
        await loadRoles(); // 重新加载数据

        present({
          message: '权限分配成功',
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

  // 处理API权限选择
  const handleApiPermissionToggle = (permission: string) => {
    const currentPermissions = permissionData.apiPermissions || [];
    const newPermissions = currentPermissions.includes(permission)
      ? currentPermissions.filter((p: string) => p !== permission)
      : [...currentPermissions, permission];

    setPermissionData({
      ...permissionData,
      apiPermissions: newPermissions
    });
  };

  // 处理路由权限选择
  const handleRoutePermissionToggle = (permission: string) => {
    const currentPermissions = permissionData.routePermissions || [];
    const newPermissions = currentPermissions.includes(permission)
      ? currentPermissions.filter((p: string) => p !== permission)
      : [...currentPermissions, permission];

    setPermissionData({
      ...permissionData,
      routePermissions: newPermissions
    });
  };

  // 全选/取消全选API权限
  const toggleAllApiPermissions = () => {
    const currentPermissions = permissionData.apiPermissions || [];
    const filteredApiPermissions = getFilteredApiPermissions();
    const isAllFilteredSelected = filteredApiPermissions.every((permission: string) => 
      currentPermissions.includes(permission)
    );

    if (isAllFilteredSelected) {
      // 取消选择当前搜索结果中的所有权限
      const newPermissions = currentPermissions.filter((permission: string) => 
        !filteredApiPermissions.includes(permission)
      );
      setPermissionData({
        ...permissionData,
        apiPermissions: newPermissions
      });
    } else {
      // 选择当前搜索结果中的所有权限
      const newPermissions = [...new Set([...currentPermissions, ...filteredApiPermissions])];
      setPermissionData({
        ...permissionData,
        apiPermissions: newPermissions
      });
    }
  };

  // 全选/取消全选路由权限
  const toggleAllRoutePermissions = () => {
    const currentPermissions = permissionData.routePermissions || [];
    const filteredRoutePermissions = getFilteredRoutePermissions();
    const isAllFilteredSelected = filteredRoutePermissions.every((permission: string) => 
      currentPermissions.includes(permission)
    );

    if (isAllFilteredSelected) {
      // 取消选择当前搜索结果中的所有权限
      const newPermissions = currentPermissions.filter((permission: string) => 
        !filteredRoutePermissions.includes(permission)
      );
      setPermissionData({
        ...permissionData,
        routePermissions: newPermissions
      });
    } else {
      // 选择当前搜索结果中的所有权限
      const newPermissions = [...new Set([...currentPermissions, ...filteredRoutePermissions])];
      setPermissionData({
        ...permissionData,
        routePermissions: newPermissions
      });
    }
  };

  const openEditModal = (role: any) => {
    setFormData({
      id: role.id,
      roleName: role.roleName,
      roleCode: role.roleCode,
      description: role.description,
      status: role.status,
      apiPermissions: role.apiPermissions || [],
      routePermissions: role.routePermissions || []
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
          <IonButton fill='clear' size='small' className='permission-btn' onClick={() => openPermissionModal(row.original)}>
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
            <RadioGroup
              label="状态"
              required={true}
              value={formData.status}
              onChange={(value) => setFormData({ ...formData, status: value })}
              options={STATUS_OPTIONS}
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
            <RadioGroup
              label="状态"
              required={true}
              value={formData.status}
              onChange={(value) => setFormData({ ...formData, status: value })}
              options={STATUS_OPTIONS}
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

      {/* 权限分配模态框 */}
      <IonModal className='role-modal' isOpen={isPermissionModalOpen} onDidDismiss={() => {
        setIsPermissionModalOpen(false);
        setApiPermissionSearch('');
        setRoutePermissionSearch('');
      }}>
        <IonContent className='ion-padding'>
          <div className='role-input-box'>
            <h2>分配权限: {permissionData.roleName}</h2>

            {/* API权限设置 */}
            <div className='permissions-section'>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <IonLabel style={{ fontSize: '14px', fontWeight: 'bold' }}>
                  API权限 (已选择: {permissionData.apiPermissions?.length || 0}个)
                </IonLabel>
                <IonButton
                  size='small'
                  fill='clear'
                  onClick={toggleAllApiPermissions}
                >
                  {getFilteredApiPermissions().every((permission: string) => 
                    (permissionData.apiPermissions || []).includes(permission)
                  ) && getFilteredApiPermissions().length > 0 ? '取消全选' : '全选'}
                </IonButton>
              </div>

              <IonSearchbar
                value={apiPermissionSearch}
                placeholder="搜索API权限..."
                onIonInput={(e) => setApiPermissionSearch(e.detail.value!)}
                showClearButton="always"
                style={{ '--padding-start': '0px', '--padding-end': '0px' }}
              />

              <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #ddd', padding: '10px', borderRadius: '4px' }}>
                {getFilteredApiPermissions().map((permission) => (
                  <IonItem key={permission} lines='none'>
                    <IonCheckbox
                      aria-label={`选择API权限: ${permission}`}
                      checked={permissionData.apiPermissions?.includes(permission) || false}
                      onIonChange={() => handleApiPermissionToggle(permission)}
                    />
                    <IonLabel className='ion-margin-start' style={{ fontSize: '12px', color: availableApiPermissions.includes(permission) ? 'inherit' : '#666' }}>
                      {permission}
                      {!availableApiPermissions.includes(permission) && <span style={{ color: '#999', fontSize: '10px' }}> (已存在)</span>}
                    </IonLabel>
                  </IonItem>
                ))}
              </div>
            </div>

            {/* 路由权限设置 */}
            <div className='permissions-section' style={{ marginTop: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <IonLabel style={{ fontSize: '14px', fontWeight: 'bold' }}>
                  路由权限 (已选择: {permissionData.routePermissions?.length || 0}个)
                </IonLabel>
                <IonButton
                  size='small'
                  fill='clear'
                  onClick={toggleAllRoutePermissions}
                >
                  {getFilteredRoutePermissions().every((permission: string) => 
                    (permissionData.routePermissions || []).includes(permission)
                  ) && getFilteredRoutePermissions().length > 0 ? '取消全选' : '全选'}
                </IonButton>
              </div>

              <IonSearchbar
                value={routePermissionSearch}
                placeholder="搜索路由权限..."
                onIonInput={(e) => setRoutePermissionSearch(e.detail.value!)}
                showClearButton="always"
                style={{ '--padding-start': '0px', '--padding-end': '0px' }}
              />

              <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #ddd', padding: '10px', borderRadius: '4px' }}>
                {getFilteredRoutePermissions().map((permission) => (
                  <IonItem key={permission} lines='none'>
                    <IonCheckbox
                      aria-label={`选择路由权限: ${permission}`}
                      checked={permissionData.routePermissions?.includes(permission) || false}
                      onIonChange={() => handleRoutePermissionToggle(permission)}
                    />
                    <IonLabel className='ion-margin-start' style={{ fontSize: '12px', color: availableRoutePermissions.includes(permission) ? 'inherit' : '#666' }}>
                      {permission}
                      {!availableRoutePermissions.includes(permission) && <span style={{ color: '#999', fontSize: '10px' }}> (已存在)</span>}
                    </IonLabel>
                  </IonItem>
                ))}
              </div>
            </div>
          </div>
        </IonContent>
        <IonFooter className='ion-padding'>
          <IonButton
            className='orange-btn'
            onClick={handleAssignPermissions}
            size='default'
          >
            分配权限
          </IonButton>
          <IonButton
            className='white-btn mg-t-10'
            fill='clear'
            expand='block'
            onClick={() => {
              setIsPermissionModalOpen(false);
              setApiPermissionSearch('');
              setRoutePermissionSearch('');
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