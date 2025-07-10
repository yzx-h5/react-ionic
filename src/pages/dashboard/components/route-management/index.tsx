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

// 模拟数据
const mockRoutes = [
  {
    _id: '1',
    id: 'menu_dashboard',
    uid: '6843ecaf7a7dfd75dc054858',
    title: 'Dashboard',
    path: '/dashboard',
    icon: 'appsOutline',
    parentId: null,
    level: 1,
    order: 1,
    isActive: true,
    createdTime: '2024-01-10T08:00:00Z',
    updateTime: '2024-01-15T10:30:00Z'
  },
  {
    _id: '2',
    id: 'menu_product',
    uid: '6843ecaf7a7dfd75dc054858',
    title: '产品管理',
    path: '/dashboard/product-list',
    icon: 'cubeOutline',
    parentId: 'menu_dashboard',
    level: 2,
    order: 1,
    isActive: true,
    createdTime: '2024-01-10T08:00:00Z',
    updateTime: '2024-01-15T10:30:00Z'
  },
  {
    _id: '3',
    id: 'menu_user',
    uid: '6843ecaf7a7dfd75dc054858',
    title: '用户管理',
    path: '/dashboard/user-management',
    icon: 'peopleOutline',
    parentId: 'menu_dashboard',
    level: 2,
    order: 2,
    isActive: false,
    createdTime: '2024-01-10T08:00:00Z',
    updateTime: '2024-01-15T10:30:00Z'
  },
  {
    _id: '4',
    id: 'menu_auth',
    uid: '6843ecaf7a7dfd75dc054858',
    title: 'Auth',
    path: '/auth',
    icon: 'shieldOutline',
    parentId: null,
    level: 1,
    order: 2,
    isActive: true,
    createdTime: '2024-01-10T08:00:00Z',
    updateTime: '2024-01-15T10:30:00Z'
  },
  {
    _id: '5',
    id: 'menu_settings',
    uid: '6843ecaf7a7dfd75dc054858',
    title: '系统设置',
    path: '/dashboard/settings',
    icon: 'settingsOutline',
    parentId: 'menu_dashboard',
    level: 2,
    order: 3,
    isActive: true,
    createdTime: '2024-01-10T08:00:00Z',
    updateTime: '2024-01-15T10:30:00Z'
  }
];

const RouteManagement: React.FC = () => {
  const dispatch = useDispatch();
  const pageSize = useSelector((state: any) => state.pageSize);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [routes, setRoutes] = useState<any[]>([]);
  const [filteredRoutes, setFilteredRoutes] = useState<any[]>([]);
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
    parentId: null,
    level: 1,
    order: 1,
    isActive: true
  });
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [showBatchDeleteAlert, setShowBatchDeleteAlert] = useState(false);
  const [showSingleDeleteAlert, setShowSingleDeleteAlert] = useState(false);
  const [deletingRouteId, setDeletingRouteId] = useState<string>('');

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    filterAndPaginateRoutes();
  }, [routes, searchTerm, page, pageSize, sortBy, sortOrder]);

  const init = async () => {
    try {
      startLoading();
      setPage(1);
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 500));
      setRoutes(mockRoutes);
    } catch (ex: any) {
      showAlert('初始化数据失败');
    } finally {
      stopLoading();
    }
  };

  const filterAndPaginateRoutes = () => {
    let filtered = routes.filter(route => 
      route.path.toLowerCase().includes(searchTerm.toLowerCase()) ||
      route.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      route.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      route.icon.toLowerCase().includes(searchTerm.toLowerCase())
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
    setFilteredRoutes(filtered.slice(startIndex, endIndex));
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
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newRoutes = routes.filter(route => route._id !== id);
      setRoutes(newRoutes);
      setSelectedIds([]);
      
      present({
        message: '路由删除成功',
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
      
      const newRoutes = routes.filter(route => !selectedIds.includes(route._id));
      setRoutes(newRoutes);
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

  const handleCreateRoute = async () => {
    try {
      startLoading();
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newRoute = {
        ...formData,
        _id: Date.now().toString(),
        uid: '6843ecaf7a7dfd75dc054858', // 默认用户ID
        createdTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
      };
      
      setRoutes([newRoute, ...routes]);
      setIsCreateModalOpen(false);
      setFormData({
        _id: '',
        id: '',
        uid: '',
        title: '',
        path: '',
        icon: '',
        parentId: null,
        level: 1,
        order: 1,
        isActive: true
      });
      
      present({
        message: '路由创建成功',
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

  const handleUpdateRoute = async () => {
    try {
      startLoading();
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newRoutes = routes.map(route => 
        route._id === formData._id 
          ? { ...formData, updateTime: new Date().toISOString() }
          : route
      );
      
      setRoutes(newRoutes);
      setIsEditModalOpen(false);
      
      present({
        message: '路由更新成功',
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

  const openEditModal = (route: any) => {
    setCurrentRoute(route);
    setFormData({ ...route });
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

  const getRowId = useCallback((row: any) => row._id, []);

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
    dispatch({ type: SETPAGESIZE, data: newPageSize });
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
              parentId: null,
              level: 1,
              order: 1,
              isActive: true
            });
            setWarnings([]);
            setTouched(false);
            setIsCreateModalOpen(true);
          }}
          shape='round'
          size='small'
        >
          新建路由
        </IonButton>
        {selectedIds.length > 0 && filteredRoutes.length > 0 && (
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
        data={filteredRoutes}
        columns={columns}
        showCheckbox={true}
        onSelectionChange={handleSelectionChange}
        getRowId={getRowId}
        enableSorting={true}
        enableFiltering={false}
        enablePagination={false}
        onSort={handleSort}
        enableExcelExport={true}
        excelFileName="路由管理数据"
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

      {/* 创建路由模态框 */}
      <IonModal className='route-modal' isOpen={isCreateModalOpen} onDidDismiss={() => {
        setIsCreateModalOpen(false);
        setWarnings([]);
        setTouched(false);
      }}>
        <IonContent className='ion-padding'>
          <div className='route-input-box'>
            <h2>创建路由</h2>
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
              requiredMessage='请输入图标名称'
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
              value={formData.level?.toString()}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              requiredMessage='请输入层级'
            />
            <CustomInput
              id='order'
              type='number'
              label='排序'
              labelPlacement='floating'
              form={formData}
              value={formData.order?.toString()}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              requiredMessage='请输入排序'
            />
            <IonSelect
              className='method-select-field'
              placeholder="选择状态"
              value={formData.isActive}
              onIonChange={(e: any) => setFormData({...formData, isActive: e.detail.value})}
            >
              <IonSelectOption value={true}>启用</IonSelectOption>
              <IonSelectOption value={false}>禁用</IonSelectOption>
            </IonSelect>
          </div>
        </IonContent>
        <IonFooter className='ion-padding'>
          <IonButton
            className='orange-btn'
            onClick={handleCreateRoute}
            size='default'
            disabled={!formData.id?.trim() || !formData.title?.trim() || !formData.path?.trim() || !formData.icon?.trim()}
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
            <h2>编辑路由</h2>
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
              requiredMessage='请输入图标名称'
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
              value={formData.level?.toString()}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              requiredMessage='请输入层级'
            />
            <CustomInput
              id='order'
              type='number'
              label='排序'
              labelPlacement='floating'
              form={formData}
              value={formData.order?.toString()}
              setValue={setFormData}
              setTouched={setTouched}
              handleWarningData={handleWarningData}
              isTouched={isTouched}
              requiredMessage='请输入排序'
            />
            <IonSelect
              className='method-select-field'
              placeholder="选择状态"
              value={formData.isActive}
              onIonChange={(e: any) => setFormData({...formData, isActive: e.detail.value})}
            >
              <IonSelectOption value={true}>启用</IonSelectOption>
              <IonSelectOption value={false}>禁用</IonSelectOption>
            </IonSelect>
          </div>
        </IonContent>
        <IonFooter className='ion-padding'>
          <IonButton
            className='orange-btn'
            onClick={handleUpdateRoute}
            size='default'
            disabled={!formData.id?.trim() || !formData.title?.trim() || !formData.path?.trim() || !formData.icon?.trim()}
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