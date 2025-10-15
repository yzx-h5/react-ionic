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
import { refreshOutline, trashOutline, createOutline } from 'ionicons/icons';
import { ColumnDef } from '@tanstack/react-table';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import RadioGroup from '@/components/radio-group';
import Toggle from '@/components/toggle';
import { queryApi, deleteApi, batchDeleteApi, createApi, updateApi, seedActions, findAllApi } from '@/api/api';
import { formatDate } from '@/utils/common';
import ReactPaginate from '@/components/pagination';
import TanStackTable from '@/components/react-table';
import CustomInput from '@/components/custom-input';
import { SETPAGESIZE, SETAPICONFIGS } from '@/redux/type';
import { METHOD_OPTIONS } from '@/types/modeOptions';

const ApiManagement: React.FC = () => {
  const dispatch = useDispatch();
  const pageSize = useSelector((state: any) => state.pageSize);
  const userInfo = useSelector((state: any) => state.userInfo);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [apis, setApis] = useState<any[]>([]);
  const [present] = useIonToast();
  const [page, setPage] = useState(1);
  const [rotate, setRotate] = useState(false);
  const [sortBy, setSortBy] = useState<string>('updateTime');
  const [sortOrder, setSortOrder] = useState<string>('desc');
  const [describe, setDescribe] = useState('');
  const [totalPages, setTotalPages] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentApi, setCurrentApi] = useState<any>({});
  const [formData, setFormData] = useState<any>({
    id: '',
    key: '',
    value: '',
    method: 'GET',
    status: 'active',
    uid: null
  });
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [showBatchDeleteAlert, setShowBatchDeleteAlert] = useState(false);
  const [showSingleDeleteAlert, setShowSingleDeleteAlert] = useState(false);
  const [deletingApiId, setDeletingApiId] = useState<string>('');
  const [showGenerateAlert, setShowGenerateAlert] = useState(false);

  useEffect(() => {
    init();
  }, []);

  // 更新store中的API配置
  const updateStoreApiConfigs = async () => {
    try {
      const apiConfigRes: any = await findAllApi();
      if (get(apiConfigRes, 'statusCode') === 200) {
        dispatch({ type: SETAPICONFIGS, data: get(apiConfigRes, 'data.records', []) });
      }
    } catch (error) {
      console.warn('更新store中的API配置失败:', error);
    }
  };

  const init = async () => {
    try {
      startLoading();
      setPage(1);
      const res = await getApis({
        page: 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          key: describe,
          value: describe,
          id: describe
        }
      });
      setTotalPages(get(res, 'total'));
      setApis(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const getApis = async ({
    page = 1,
    pageSize = 10,
    sortBy = 'updateTime',
    sortOrder = 'desc',
    filters = { key: '', value: '', id: '' }
  }): Promise<any> => {
    try {
      setLoading(true);
      startLoading();
      const res = await queryApi({
        page,
        pageSize,
        sortBy,
        sortOrder,
        filters
      });
      return res.data;
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
      return [];
    } finally {
      setLoading(false);
      stopLoading();
    }
  };

  const handleSort = async (sortBy: string, sortOrder: string) => {
    setSortBy(sortBy);
    setSortOrder(sortOrder);
    try {
      startLoading();
      setPage(1);
      const res = await getApis({ page: 1, pageSize, sortBy, sortOrder, filters: { key: describe, value: describe, id: describe } });
      setTotalPages(get(res, 'total'));
      setApis(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const handleExport = async (): Promise<any[]> => {
    try {
      startLoading();
      const res = await getApis({ 
        page: 1, 
        pageSize: 999999, 
        sortBy, 
        sortOrder, 
        filters: { key: describe, value: describe, id: describe } 
      });
      return get(res, 'records', []);
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
      return [];
    } finally {
      stopLoading();
    }
  };

  const openSingleDeleteAlert = (id: string) => {
    setDeletingApiId(id);
    setShowSingleDeleteAlert(true);
  };

  const handleDeleteClick = async (id: string) => {
    try {
      startLoading();
      const res = await deleteApi({ id });
      if (get(res, 'statusCode') === 200) {
        present({
          message: get(res, 'message'),
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        setSelectedIds([]);
        handleSmartRefresh();
        // 更新store中的API配置
        await updateStoreApiConfigs();
        return;
      }
      throw new Error(get(res, 'message'));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const handleBatchDelete = async () => {
    try {
      startLoading();
      const res = await batchDeleteApi({ ids: selectedIds });
      if (get(res, 'statusCode') === 200) {
        present({
          message: get(res, 'message'),
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        setSelectedIds([]);
        handleSmartRefresh();
        // 更新store中的API配置
        await updateStoreApiConfigs();
        return;
      }
      throw new Error(get(res, 'message'));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const handleInput = async (ev: Event) => {
    let queryText = '';
    const target = ev.target as HTMLIonSearchbarElement;
    if (target) queryText = target.value!.toLowerCase();
    setDescribe(queryText);
    try {
      // 搜索时重置页码为1
      setPage(1);
      const res = await getApis({
        page: 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          key: queryText,
          value: queryText,
          id: queryText
        }
      });
      setTotalPages(get(res, 'total'));
      setApis(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    }
  };

  const handleRefresh = async () => {
    setRotate(true);
    setTimeout(() => setRotate(false), 500);
    setPage(1);
    init();
  };

  // 智能刷新 - 删除后保持当前页码，如果当前页没有数据则跳到前一页
  const handleSmartRefresh = async () => {
    try {
      startLoading();
      const res = await getApis({
        page,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          key: describe,
          value: describe,
          id: describe
        }
      });
      const newTotalPages = get(res, 'total');
      const newRecords = get(res, 'records', []);

      // 如果当前页没有数据且不是第一页，则跳到前一页
      if (newRecords.length === 0 && page > 1) {
        const newPage = page - 1;
        setPage(newPage);
        const retryRes = await getApis({
          page: newPage,
          pageSize,
          sortBy,
          sortOrder,
          filters: {
            key: describe,
            value: describe,
            id: describe
          }
        });
        setTotalPages(get(retryRes, 'total'));
        setApis(get(retryRes, 'records', []));
      } else {
        setTotalPages(newTotalPages);
        setApis(newRecords);
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const handleCreateApi = async () => {
    try {
      startLoading();
      const createData = {
        key: formData.key,
        value: formData.value,
        method: formData.method,
        status: formData.status
      };
      const res = await createApi(createData);
      if (get(res, 'statusCode') === 200) {
        present({
          message: '权限配置创建成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        setIsCreateModalOpen(false);
        setFormData({ id: '', key: '', value: '', method: 'GET', status: 'active', uid: null });
        handleRefresh();
        // 更新store中的API配置
        await updateStoreApiConfigs();
        return;
      }
      throw new Error(get(res, 'message'));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const handleUpdateApi = async () => {
    try {
      startLoading();
      const res = await updateApi({ ...formData, _id: currentApi._id });
      if (get(res, 'statusCode') === 200) {
        present({
          message: '权限配置更新成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        setIsEditModalOpen(false);
        setFormData({ id: '', key: '', value: '', method: 'GET', status: 'active', uid: null });
        handleRefresh();
        // 更新store中的API配置
        await updateStoreApiConfigs();
        return;
      }
      throw new Error(get(res, 'message'));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const handleSeedActions = async () => {
    try {
      startLoading();
      const res = await seedActions();
      if (get(res, 'statusCode') === 200) {
        present({
          message: '权限配置创建成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        setPage(1);
        await handleRefresh();
        // 更新store中的API配置
        await updateStoreApiConfigs();
        return;
      }
      throw new Error(get(res, 'message'));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const openEditModal = (api: any) => {
    setCurrentApi(api);
    setFormData({
      id: api.id,
      key: api.key,
      value: api.value,
      method: api.method || 'GET',
      status: api.status || 'active',
      uid: typeof api.uid === 'object' && api.uid !== null ? api.uid._id : api.uid
    });
    setWarnings([]);
    setTouched(false);
    setIsEditModalOpen(true);
  };

  const handleWarningData = (id: string, message: string) => {
    const existingIndex = warnings.findIndex(warning => warning.id === id);
    if (existingIndex !== -1) {
      const updatedWarnings = [...warnings];
      updatedWarnings[existingIndex] = { id, message };
      setWarnings(updatedWarnings);
    } else {
      setWarnings([...warnings, { id, message }]);
    }
  };

  // 选择处理
  const handleSelectionChange = useCallback((newSelectedIds: string[]) => {
    setSelectedIds(newSelectedIds);
  }, []);

  // 用useCallback包装getRowId函数以避免无限循环
  const getRowId = useCallback((row: any, index: number) => {
    // 如果id存在且唯一则使用id，否则使用index保证唯一性
    return row.id ? `${row.id}_${index}` : `row_${index}`;
  }, []);

  // 定义表格列
  const columns = useMemo<ColumnDef<any>[]>(() => [
    {
      accessorKey: 'id',
      header: 'ID',
      size: 130,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '120px', minWidth: '120px' } }>
          { getValue() as string }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'key',
      header: 'Key',
      size: 160,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '150px', minWidth: '150px' } }>
          { getValue() as string }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'value',
      header: 'Value',
      size: 160,
      cell: ({ getValue }) => (
        <IonLabel style={ { minWidth: '150px' } }>
          { getValue() as string }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'method',
      header: '方法',
      size: 80,
      cell: ({ getValue }) => {
        const method = getValue() as string;
        const getMethodStyles = (method: string) => {
          switch (method) {
            case 'GET':
              return {
                color: '#52c41a',
                backgroundColor: '#f6ffed',
                border: '1px solid #b7eb8f',
                borderRadius: '4px',
                padding: '2px 6px'
              };
            case 'POST':
              return {
                color: '#1890ff',
                backgroundColor: '#e6f7ff',
                border: '1px solid #91d5ff',
                borderRadius: '4px',
                padding: '2px 6px'
              };
            case 'PUT':
              return {
                color: '#fa8c16',
                backgroundColor: '#fff7e6',
                border: '1px solid #ffd591',
                borderRadius: '4px',
                padding: '2px 6px'
              };
            case 'DELETE':
              return {
                color: '#ff4d4f',
                backgroundColor: '#fff2f0',
                border: '1px solid #ffb3b3',
                borderRadius: '4px',
                padding: '2px 6px'
              };
            default:
              return {
                color: '#666',
                backgroundColor: '#f5f5f5',
                border: '1px solid #d9d9d9',
                borderRadius: '4px',
                padding: '2px 6px'
              };
          }
        };
        return (
          <IonLabel style={ {
            maxWidth: '60px',
            minWidth: '60px',
            fontSize: '11px',
            fontWeight: 'bold',
            display: 'inline-block',
            textAlign: 'center',
            ...getMethodStyles(method)
          } }>
            { method || 'GET' }
          </IonLabel>
        );
      },
    },
    {
      accessorKey: 'uid',
      header: 'User ID',
      size: 110,
      cell: ({ getValue }) => {
        const uid = getValue() as any;
        return (
          <IonLabel style={ { maxWidth: '100px', minWidth: '100px' } }>
            { typeof uid === 'object' && uid !== null
              ? (uid.username || uid.email || uid._id || 'User')
              : (uid || 'System')
            }
          </IonLabel>
        );
      },
    },
    {
      accessorKey: 'updateTime',
      header: 'Update Time',
      size: 150,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '110px', minWidth: '110px' } }>
          { formatDate(getValue() as string, 'YYYY-MM-DD HH:mm') }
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
          <IonLabel style={ {
            maxWidth: '60px',
            minWidth: '60px',
            fontSize: '11px',
            color: status === 'active' ? '#52c41a' : '#ff4d4f'
          } }>
            { status === 'active' ? '启用' : '禁用' }
          </IonLabel>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      size: 100,
      enableSorting: false,
      cell: ({ row }) => (
        <IonLabel className='api-management-btn-box'>
          <IonButton fill='clear' size='small' className='edit-btn' onClick={ () => openEditModal(row.original) }>
            <IonIcon slot='icon-only' icon={ createOutline } style={ { fontSize: '16px' } }></IonIcon>
          </IonButton>
          <IonButton fill='clear' size='small' className='delete-btn' onClick={ () => openSingleDeleteAlert(row.original.id) }>
            <IonIcon slot='icon-only' icon={ trashOutline } style={ { fontSize: '16px' } }></IonIcon>
          </IonButton>
        </IonLabel>
      ),
    },
  ], []);

  const handlePageChange = async (page: number, newPageSize: number) => {
    try {
      setPage(page + 1);
      dispatch({ type: SETPAGESIZE, data: newPageSize });
      const res = await getApis({
        page: page + 1,
        pageSize: newPageSize,
        sortBy,
        sortOrder,
        filters: {
          key: describe,
          value: describe,
          id: describe
        }
      });
      setTotalPages(get(res, 'total'));
      setApis(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    }
  };

  return (
    <div className='api-management-container' ref={ containerRef }>
      <div className='search-box'>
        <IonSearchbar
          className='search-input'
          value={ describe }
          debounce={ 1000 }
          placeholder='Search permissions'
          onIonInput={ handleInput }
          showClearButton='always'
        />
        <IonButton
          className={ `transparent-btn ${rotate ? 'rotate' : ''}` }
          onClick={ handleRefresh }
          shape='round'
          size='small'
        >
          <IonIcon slot='icon-only' icon={ refreshOutline } style={ { fontSize: '16px' } }></IonIcon>
        </IonButton>
      </div>
      <div className='action-buttons'>
        <IonButton
          className='add-btn'
          onClick={ () => {
            setFormData({ id: '', key: '', value: '', method: 'GET', status: 'active', uid: null });
            setWarnings([]);
            setTouched(false);
            setIsCreateModalOpen(true);
          } }
          shape='round'
          size='small'
        >
          Create
        </IonButton>
        { selectedIds.length > 0 && apis.length > 0 && (
          <IonButton
            className='delete-batch-btn'
            onClick={ () => setShowBatchDeleteAlert(true) }
            shape='round'
            color='danger'
            size='small'
          >
            <IonIcon slot='icon-only' icon={ trashOutline } style={ { fontSize: '16px' } }></IonIcon>
            Batch Delete ({ selectedIds.length })
          </IonButton>
        ) }
      </div>
      <TanStackTable
        selectedIds={ selectedIds }
        data={ apis }
        columns={ columns }
        showCheckbox={ true }
        onSelectionChange={ handleSelectionChange }
        getRowId={ getRowId }
        enableSorting={ true }
        enableFiltering={ false }
        enablePagination={ false }
        onSort={ handleSort }
        enableExcelExport={ true }
        excelFileName='API管理数据'
        onExport={ handleExport }
      />

      <ReactPaginate
        key={ `pagination-${totalPages}` }
        className='mg-t-10'
        initialPage={ page }
        totalPages={ totalPages }
        initPageSize={ pageSize }
        onPageChange={ handlePageChange }
        pageSizeOptions={ [1, 5, 10, 15, 20] }
      />

      {/* 创建权限模态框 */ }
      <IonModal className='api-modal' isOpen={ isCreateModalOpen } onDidDismiss={ () => {
        setIsCreateModalOpen(false);
        setWarnings([]);
        setTouched(false);
      } }>
        <IonContent className='ion-padding'>
          <div className='api-input-box'>
            <h2>Create Permission</h2>
            <CustomInput
              id='key'
              type='text'
              label='Permission Key'
              labelPlacement='floating'
              form={ formData }
              value={ formData.key }
              setValue={ setFormData }
              setTouched={ setTouched }
              handleWarningData={ handleWarningData }
              isTouched={ isTouched }
              required={ true }
              requiredMessage='Please enter permission key'
            />
            <CustomInput
              id='value'
              type='text'
              label='Permission Value'
              labelPlacement='floating'
              form={ formData }
              value={ formData.value }
              setValue={ setFormData }
              setTouched={ setTouched }
              handleWarningData={ handleWarningData }
              isTouched={ isTouched }
              required={ true }
              requiredMessage='Please enter permission value'
            />
            <RadioGroup
              label="请求方法"
              required={ true }
              value={ formData.method }
              onChange={ (value) => setFormData({ ...formData, method: value }) }
              options={ METHOD_OPTIONS }
            />
            <Toggle
              label='启用'
              required={ true }
              checked={ formData.status === 'active' }
              onChange={ (checked) => setFormData({ ...formData, status: checked ? 'active' : 'inactive' }) }
            />
          </div>
        </IonContent>
        <IonFooter className='ion-padding'>
          <IonButton
            className='orange-btn'
            onClick={ handleCreateApi }
            size='default'
            disabled={ !formData.key?.trim() || !formData.value?.trim() }
          >
            Create
          </IonButton>
          <IonButton
            className='white-btn mg-t-10'
            fill='clear'
            expand='block'
            onClick={ () => {
              setIsCreateModalOpen(false);
              setWarnings([]);
              setTouched(false);
            } }
            size='default'
          >
            Cancel
          </IonButton>
        </IonFooter>
      </IonModal>

      {/* 编辑权限模态框 */ }
      <IonModal className='api-modal' isOpen={ isEditModalOpen } onDidDismiss={ () => {
        setIsEditModalOpen(false);
        setWarnings([]);
        setTouched(false);
      } }>
        <IonContent className='ion-padding'>
          <div className='api-input-box'>
            <h2>Edit Permission</h2>
            <CustomInput
              id='key'
              type='text'
              label='Permission Key'
              labelPlacement='floating'
              form={ formData }
              value={ formData.key }
              setValue={ setFormData }
              setTouched={ setTouched }
              handleWarningData={ handleWarningData }
              isTouched={ isTouched }
              required={ true }
              requiredMessage='Please enter permission key'
            />
            <CustomInput
              id='value'
              type='text'
              label='Permission Value'
              labelPlacement='floating'
              form={ formData }
              value={ formData.value }
              setValue={ setFormData }
              setTouched={ setTouched }
              handleWarningData={ handleWarningData }
              isTouched={ isTouched }
              required={ true }
              requiredMessage='Please enter permission value'
            />
            <RadioGroup
              label="请求方法"
              required={ true }
              value={ formData.method }
              onChange={ (value) => setFormData({ ...formData, method: value }) }
              options={ METHOD_OPTIONS }
            />
            <Toggle
              label='启用'
              required={ true }
              checked={ formData.status === 'active' }
              onChange={ (checked) => setFormData({ ...formData, status: checked ? 'active' : 'inactive' }) }
            />
          </div>
        </IonContent>
        <IonFooter className='ion-padding'>
          <IonButton
            className='orange-btn'
            onClick={ handleUpdateApi }
            size='default'
            disabled={ !formData.key?.trim() || !formData.value?.trim() }
          >
            Update
          </IonButton>
          <IonButton
            className='white-btn mg-t-10'
            fill='clear'
            expand='block'
            onClick={ () => {
              setIsEditModalOpen(false);
              setWarnings([]);
              setTouched(false);
            } }
            size='default'
          >
            Cancel
          </IonButton>
        </IonFooter>
      </IonModal>

      {/* 单个删除确认弹窗 */ }
      <IonAlert
        isOpen={ showSingleDeleteAlert }
        onDidDismiss={ () => setShowSingleDeleteAlert(false) }
        header='Confirm Delete'
        message='Are you sure you want to delete this permission?'
        buttons={ [
          {
            text: 'Cancel',
            role: 'cancel',
            handler: () => setShowSingleDeleteAlert(false)
          },
          {
            text: 'Confirm',
            role: 'confirm',
            handler: () => {
              setShowSingleDeleteAlert(false);
              handleDeleteClick(deletingApiId);
            },
          },
        ] }
      />

      {/* 批量删除确认弹窗 */ }
      <IonAlert
        isOpen={ showBatchDeleteAlert }
        onDidDismiss={ () => setShowBatchDeleteAlert(false) }
        header='Confirm Batch Delete'
        message={ `Are you sure you want to delete ${selectedIds.length} selected permissions?` }
        buttons={ [
          {
            text: 'Cancel',
            role: 'cancel',
            handler: () => setShowBatchDeleteAlert(false)
          },
          {
            text: 'Confirm',
            role: 'confirm',
            handler: () => {
              setShowBatchDeleteAlert(false);
              handleBatchDelete();
            },
          },
        ] }
      />

      {/* Generate 确认弹窗 */ }
      <IonAlert
        isOpen={ showGenerateAlert }
        onDidDismiss={ () => setShowGenerateAlert(false) }
        header='确认生成权限配置'
        message='您确定要生成权限配置吗？此操作将创建新的权限设置。'
        buttons={ [
          {
            text: '取消',
            role: 'cancel',
            handler: () => setShowGenerateAlert(false)
          },
          {
            text: '确认',
            role: 'confirm',
            handler: () => {
              setShowGenerateAlert(false);
              handleSeedActions();
            },
          },
        ] }
      />
    </div>
  );
};

export default ApiManagement; 