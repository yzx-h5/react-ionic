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
  IonSelect,
  IonSelectOption,
  IonItem,
  IonCheckbox,
} from '@ionic/react';
import { refreshOutline, trashOutline, createOutline } from 'ionicons/icons';
import { ColumnDef } from '@tanstack/react-table';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { formatDate } from '@/utils/common';
import ReactPaginate from '@/components/pagination';
import TanStackTable from '@/components/react-table';
import CustomInput from '@/components/custom-input';
import { SETPAGESIZE } from '@/redux/type';

// 模拟权限数据
const mockPermissions = [
  { id: '1', name: 'user:read', description: '用户查看权限' },
  { id: '2', name: 'user:write', description: '用户编辑权限' },
  { id: '3', name: 'user:delete', description: '用户删除权限' },
  { id: '4', name: 'product:read', description: '产品查看权限' },
  { id: '5', name: 'product:write', description: '产品编辑权限' },
  { id: '6', name: 'product:delete', description: '产品删除权限' },
  { id: '7', name: 'admin:all', description: '管理员所有权限' },
];

// 模拟角色数据
const mockRoles = [
  {
    id: '1',
    name: '管理员',
    code: 'admin',
    description: '系统管理员，拥有所有权限',
    status: 'active',
    permissions: ['1', '2', '3', '4', '5', '6', '7'],
    createTime: '2024-01-10T08:00:00Z',
    updateTime: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    name: '普通用户',
    code: 'user',
    description: '普通用户，只能查看基本信息',
    status: 'active',
    permissions: ['1', '4'],
    createTime: '2024-01-10T08:00:00Z',
    updateTime: '2024-01-15T10:30:00Z'
  },
  {
    id: '3',
    name: '编辑员',
    code: 'editor',
    description: '内容编辑员，可以编辑产品信息',
    status: 'active',
    permissions: ['1', '4', '5'],
    createTime: '2024-01-10T08:00:00Z',
    updateTime: '2024-01-15T10:30:00Z'
  },
  {
    id: '4',
    name: '测试角色',
    code: 'test',
    description: '测试用角色',
    status: 'inactive',
    permissions: ['1'],
    createTime: '2024-01-10T08:00:00Z',
    updateTime: '2024-01-15T10:30:00Z'
  }
];

const RoleManagement: React.FC = () => {
  const dispatch = useDispatch();
  const pageSize = useSelector((state: any) => state.pageSize);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [roles, setRoles] = useState<any[]>([]);
  const [filteredRoles, setFilteredRoles] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any[]>([]);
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
  const [currentRole, setCurrentRole] = useState<any>({});
  const [formData, setFormData] = useState<any>({
    id: '',
    name: '',
    code: '',
    description: '',
    status: 'active',
    permissions: []
  });
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [showBatchDeleteAlert, setShowBatchDeleteAlert] = useState(false);
  const [showSingleDeleteAlert, setShowSingleDeleteAlert] = useState(false);
  const [deletingRoleId, setDeletingRoleId] = useState<string>('');

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    filterAndPaginateRoles();
  }, [roles, searchTerm, page, pageSize, sortBy, sortOrder]);

  const init = async () => {
    try {
      startLoading();
      setPage(1);
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 500));
      setRoles(mockRoles);
      setPermissions(mockPermissions);
    } catch (ex: any) {
      showAlert('初始化数据失败');
    } finally {
      stopLoading();
    }
  };

  const filterAndPaginateRoles = () => {
    let filtered = roles.filter(role => 
      role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      role.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      role.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // 排序
    filtered.sort((a, b) => {
      const aValue = get(a, sortBy, '');
      const bValue = get(b, sortBy, '');
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setTotalPages(Math.ceil(filtered.length / pageSize));
    
    // 分页
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    setFilteredRoles(filtered.slice(startIndex, endIndex));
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
    setDeletingRoleId(id);
    setShowSingleDeleteAlert(true);
  };

  const handleDeleteClick = async (id: string) => {
    try {
      startLoading();
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newRoles = roles.filter(role => role.id !== id);
      setRoles(newRoles);
      setSelectedIds([]);
      
      present({
        message: '角色删除成功',
        duration: 1000,
        color: 'light',
        position: 'top',
        animated: true
      });
    } catch (ex: any) {
      showAlert('删除失败');
    } finally {
      stopLoading();
    }
  };

  const handleBatchDelete = async () => {
    try {
      startLoading();
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newRoles = roles.filter(role => !selectedIds.includes(role.id));
      setRoles(newRoles);
      setSelectedIds([]);
      
      present({
        message: '批量删除成功',
        duration: 1000,
        color: 'light',
        position: 'top',
        animated: true
      });
    } catch (ex: any) {
      showAlert('批量删除失败');
    } finally {
      stopLoading();
    }
  };

  const handleRefresh = async () => {
    setRotate(true);
    setTimeout(() => setRotate(false), 500);
    setPage(1);
    await init();
  };

  const handleCreateRole = async () => {
    try {
      startLoading();
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newRole = {
        ...formData,
        id: Date.now().toString(),
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
      };
      
      setRoles([newRole, ...roles]);
      setIsCreateModalOpen(false);
      resetFormData();
      
      present({
        message: '角色创建成功',
        duration: 1000,
        color: 'light',
        position: 'top',
        animated: true
      });
    } catch (ex: any) {
      showAlert('创建失败');
    } finally {
      stopLoading();
    }
  };

  const handleUpdateRole = async () => {
    try {
      startLoading();
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newRoles = roles.map(role => 
        role.id === formData.id 
          ? { ...formData, updateTime: new Date().toISOString() }
          : role
      );
      
      setRoles(newRoles);
      setIsEditModalOpen(false);
      
      present({
        message: '角色更新成功',
        duration: 1000,
        color: 'light',
        position: 'top',
        animated: true
      });
    } catch (ex: any) {
      showAlert('更新失败');
    } finally {
      stopLoading();
    }
  };

  const openEditModal = (role: any) => {
    setCurrentRole(role);
    setFormData({ ...role });
    setWarnings([]);
    setTouched(false);
    setIsEditModalOpen(true);
  };

  const resetFormData = () => {
    setFormData({
      id: '',
      name: '',
      code: '',
      description: '',
      status: 'active',
      permissions: []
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

  const getRowId = useCallback((row: any) => row.id, []);

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    const newPermissions = checked 
      ? [...formData.permissions, permissionId]
      : formData.permissions.filter((id: string) => id !== permissionId);
    
    setFormData({ ...formData, permissions: newPermissions });
  };

  const getPermissionNames = (permissionIds: string[]) => {
    return permissionIds
      .map(id => permissions.find(p => p.id === id)?.name)
      .filter(Boolean)
      .join(', ');
  };

  const columns: ColumnDef<any>[] = useMemo(() => [
    {
      accessorKey: 'name',
      header: '角色名称',
      size: 120,
      cell: ({ getValue }) => (
        <IonLabel style={{ maxWidth: '100px', minWidth: '100px', fontSize: '12px' }}>
          {getValue() as string}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'code',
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
      accessorKey: 'permissions',
      header: '权限',
      size: 250,
      enableSorting: false,
      cell: ({ getValue }) => {
        const permissionIds = getValue() as string[];
        const permissionNames = getPermissionNames(permissionIds);
        return (
          <IonLabel style={{ 
            maxWidth: '230px', 
            minWidth: '230px', 
            fontSize: '11px',
            wordBreak: 'break-word'
          }}>
            {permissionNames || '无权限'}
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
          <IonButton fill='clear' size='small' className='delete-btn' onClick={() => openSingleDeleteAlert(row.original.id)}>
            <IonIcon slot='icon-only' icon={trashOutline} style={{ fontSize: '16px' }}></IonIcon>
          </IonButton>
        </IonLabel>
      ),
    },
  ], [permissions]);

  const handlePageChange = async (page: number, newPageSize: number) => {
    setPage(page + 1);
    dispatch({ type: SETPAGESIZE, data: newPageSize });
  };

  return (
    <div className='role-management-container' ref={containerRef}>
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
          新建角色
        </IonButton>
        {selectedIds.length > 0 && filteredRoles.length > 0 && (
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
      <TanStackTable
        selectedIds={selectedIds}
        data={filteredRoles}
        columns={columns}
        showCheckbox={true}
        onSelectionChange={handleSelectionChange}
        getRowId={getRowId}
        enableSorting={true}
        enableFiltering={false}
        enablePagination={false}
        onSort={handleSort}
        enableExcelExport={true}
        excelFileName="角色管理数据"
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

      {/* 创建角色模态框 */}
      <IonModal className='role-modal' isOpen={isCreateModalOpen} onDidDismiss={() => {
        setIsCreateModalOpen(false);
        setWarnings([]);
        setTouched(false);
      }}>
        <IonContent className='ion-padding'>
          <div className='role-input-box'>
            <h2>创建角色</h2>
            <CustomInput
              id='name'
              type='text'
              label='角色名称'
              labelPlacement='floating'
              form={formData}
              value={formData.name}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              requiredMessage='请输入角色名称'
            />
            <CustomInput
              id='code'
              type='text'
              label='角色编码'
              labelPlacement='floating'
              form={formData}
              value={formData.code}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              requiredMessage='请输入角色编码'
            />
            <IonSelect
              className='method-select-field'
              placeholder="选择状态"
              value={formData.status}
              onIonChange={(e: any) => setFormData({...formData, status: e.detail.value})}
            >
              <IonSelectOption value="active">启用</IonSelectOption>
              <IonSelectOption value="inactive">禁用</IonSelectOption>
            </IonSelect>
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
            <div className='permissions-section'>
              <IonLabel style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '10px', display: 'block' }}>
                权限设置
              </IonLabel>
              <div className='permissions-list'>
                {permissions.map(permission => (
                  <IonItem key={permission.id} lines='none' className='permission-item'>
                    <IonCheckbox
                      checked={formData.permissions.includes(permission.id)}
                      onIonChange={(e) => handlePermissionChange(permission.id, e.detail.checked)}
                    />
                    <IonLabel className='ion-margin-start' style={{ fontSize: '12px' }}>
                      <div>{permission.name}</div>
                      <div style={{ color: '#888', fontSize: '10px' }}>{permission.description}</div>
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
            onClick={handleCreateRole}
            size='default'
            disabled={!formData.name?.trim() || !formData.code?.trim()}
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
      <IonModal className='role-modal' isOpen={isEditModalOpen} onDidDismiss={() => {
        setIsEditModalOpen(false);
        setWarnings([]);
        setTouched(false);
      }}>
        <IonContent className='ion-padding'>
          <div className='role-input-box'>
            <h2>编辑角色</h2>
            <CustomInput
              id='name'
              type='text'
              label='角色名称'
              labelPlacement='floating'
              form={formData}
              value={formData.name}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              requiredMessage='请输入角色名称'
            />
            <CustomInput
              id='code'
              type='text'
              label='角色编码'
              labelPlacement='floating'
              form={formData}
              value={formData.code}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              requiredMessage='请输入角色编码'
            />
            <IonSelect
              className='method-select-field'
              placeholder="选择状态"
              value={formData.status}
              onIonChange={(e: any) => setFormData({...formData, status: e.detail.value})}
            >
              <IonSelectOption value="active">启用</IonSelectOption>
              <IonSelectOption value="inactive">禁用</IonSelectOption>
            </IonSelect>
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
            <div className='permissions-section'>
              <IonLabel style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '10px', display: 'block' }}>
                权限设置
              </IonLabel>
              <div className='permissions-list'>
                {permissions.map(permission => (
                  <IonItem key={permission.id} lines='none' className='permission-item'>
                    <IonCheckbox
                      checked={formData.permissions.includes(permission.id)}
                      onIonChange={(e) => handlePermissionChange(permission.id, e.detail.checked)}
                    />
                    <IonLabel className='ion-margin-start' style={{ fontSize: '12px' }}>
                      <div>{permission.name}</div>
                      <div style={{ color: '#888', fontSize: '10px' }}>{permission.description}</div>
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
            onClick={handleUpdateRole}
            size='default'
            disabled={!formData.name?.trim() || !formData.code?.trim()}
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