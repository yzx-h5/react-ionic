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
import { 
  queryRoles, 
  createRole, 
  updateRole, 
  deleteRole, 
  batchDeleteRoles, 
  queryPermissions 
} from '@/api/role';



const RoleManagement: React.FC = () => {
  const dispatch = useDispatch();
  const pageSize = useSelector((state: any) => state.pageSize);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [roles, setRoles] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any[]>([]);
  const [present] = useIonToast();
  const [page, setPage] = useState(1);
  const [rotate, setRotate] = useState(false);
  const [sortBy, setSortBy] = useState<string>('updateTime');
  const [sortOrder, setSortOrder] = useState<string>('desc');
  const [searchTerm, setSearchTerm] = useState('');
  const [totalPages, setTotalPages] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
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
    loadRoles();
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);

  const init = async () => {
    try {
      startLoading();
      setPage(1);
      // 加载权限数据
      await loadPermissions();
      // 加载角色数据
      await loadRoles();
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', '初始化数据失败'));
    } finally {
      stopLoading();
    }
  };

  const loadPermissions = async () => {
    try {
      const res = await queryPermissions();
      console.log('权限数据加载结果:', res);
      
      if (get(res, 'statusCode') === 200) {
        const permissionData = get(res, 'data', []);
        setPermissions(Array.isArray(permissionData) ? permissionData : []);
      } else {
        console.warn('权限数据加载失败:', get(res, 'message'));
        setPermissions([]); // 设置空数组作为fallback
      }
    } catch (ex: any) {
      console.error('加载权限失败:', ex);
      setPermissions([]); // 设置空数组作为fallback
      // 权限加载失败不应该阻止角色管理功能，所以不显示错误提示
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
          name: searchTerm,
          code: searchTerm,
          description: searchTerm
        }
      };
      
      console.log('角色查询参数:', queryParams);
      const res = await queryRoles(queryParams);
      console.log('角色数据加载结果:', res);
      
      if (get(res, 'statusCode') === 200) {
        const data = get(res, 'data', {});
        const records = get(data, 'records', []);
        const total = get(data, 'total', 0);
        
        setRoles(Array.isArray(records) ? records : []);
        setTotalPages(Math.ceil(total / pageSize));
        setTotalRecords(total);
      } else {
        throw new Error(get(res, 'message', '加载角色数据失败'));
      }
    } catch (ex: any) {
      console.error('加载角色数据失败:', ex);
      showAlert(get(ex, 'response.data.message', '加载角色数据失败'));
      setRoles([]);
      setTotalPages(0);
      setTotalRecords(0);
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
        await loadRoles(); // 重新加载数据
        
        present({
          message: '角色删除成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
      } else {
        throw new Error(get(res, 'message', '删除失败'));
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', '删除失败'));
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
        await loadRoles(); // 重新加载数据
        
        present({
          message: '批量删除成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
      } else {
        throw new Error(get(res, 'message', '批量删除失败'));
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', '批量删除失败'));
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

  const handleCreateRole = async () => {
    try {
      startLoading();
      const createData = {
        name: formData.name,
        code: formData.code,
        description: formData.description,
        status: formData.status,
        permissions: formData.permissions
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
        throw new Error(get(res, 'message', '创建失败'));
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', '创建失败'));
    } finally {
      stopLoading();
    }
  };

  const handleUpdateRole = async () => {
    try {
      startLoading();
      const updateData = {
        id: formData.id,
        name: formData.name,
        code: formData.code,
        description: formData.description,
        status: formData.status,
        permissions: formData.permissions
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
        throw new Error(get(res, 'message', '更新失败'));
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', '更新失败'));
    } finally {
      stopLoading();
    }
  };

  const openEditModal = (role: any) => {
    setCurrentRole(role);
    
    // 处理权限数据，确保permissions是ID数组
    const permissionIds = Array.isArray(role.permissions) 
      ? role.permissions.map((p: any) => typeof p === 'object' ? p.id || p._id : p)
      : [];
    
    setFormData({ 
      ...role, 
      permissions: permissionIds 
    });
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

  const getRowId = useCallback((row: any) => row.id || row._id, []);

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    const newPermissions = checked 
      ? [...formData.permissions, permissionId]
      : formData.permissions.filter((id: string) => id !== permissionId);
    
    setFormData({ ...formData, permissions: newPermissions });
  };

  const getPermissionNames = (permissionIds: string[] | any[]) => {
    if (!Array.isArray(permissionIds)) return '无权限';
    
    return permissionIds
      .map((id: any) => {
        // 处理权限ID，可能是字符串也可能是对象
        const permissionId = typeof id === 'object' ? (id.id || id._id) : id;
        return permissions.find((p: any) => (p.id || p._id) === permissionId)?.name;
      })
      .filter(Boolean)
      .join(', ') || '无权限';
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
        {selectedIds.length > 0 && roles.length > 0 && (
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
      {loading && roles.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
          正在加载角色数据...
        </div>
      ) : roles.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
          暂无角色数据
        </div>
      ) : (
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
          excelFileName="角色管理数据"
        />
      )}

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
              <div style={{ marginBottom: '10px' }}>
                <IonButton 
                  size="small" 
                  fill="clear"
                  onClick={() => {
                    const allPermissionIds = permissions.map(p => p.id || p._id);
                    setFormData({ ...formData, permissions: allPermissionIds });
                  }}
                >
                  全选
                </IonButton>
                <IonButton 
                  size="small" 
                  fill="clear"
                  onClick={() => setFormData({ ...formData, permissions: [] })}
                >
                  取消全选
                </IonButton>
              </div>
              <div className='permissions-list'>
                {permissions.map(permission => (
                  <IonItem key={permission.id || permission._id} lines='none' className='permission-item'>
                    <IonCheckbox
                      checked={formData.permissions.includes(permission.id || permission._id)}
                      onIonChange={(e) => handlePermissionChange(permission.id || permission._id, e.detail.checked)}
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
              <div style={{ marginBottom: '10px' }}>
                <IonButton 
                  size="small" 
                  fill="clear"
                  onClick={() => {
                    const allPermissionIds = permissions.map(p => p.id || p._id);
                    setFormData({ ...formData, permissions: allPermissionIds });
                  }}
                >
                  全选
                </IonButton>
                <IonButton 
                  size="small" 
                  fill="clear"
                  onClick={() => setFormData({ ...formData, permissions: [] })}
                >
                  取消全选
                </IonButton>
              </div>
              <div className='permissions-list'>
                {permissions.map(permission => (
                  <IonItem key={permission.id || permission._id} lines='none' className='permission-item'>
                    <IonCheckbox
                      checked={formData.permissions.includes(permission.id || permission._id)}
                      onIonChange={(e) => handlePermissionChange(permission.id || permission._id, e.detail.checked)}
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