import { get } from 'lodash';
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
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
import { refreshOutline, addOutline, trashOutline, createOutline } from 'ionicons/icons';
import { ColumnDef } from '@tanstack/react-table';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { queryApi, deleteApi, batchDeleteApi, createApi, updateApi, seedActions, seedSystemActions } from '@/api/api';
import { formatDate } from '@/utils/common';
import ReactPaginate from '@/components/pagination';
import TanStackTable from '@/components/react-table';
import CustomInput from '@/components/custom-input';

const ApiManagement: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [apis, setApis] = useState<any[]>([]);
  const [present] = useIonToast();
  const [page, setPage] = useState(1);
  const [rotate, setRotate] = useState(false);
  const [pageSize, setPageSize] = useState(5);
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
    uid: null
  });
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [showBatchDeleteAlert, setShowBatchDeleteAlert] = useState(false);

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      startLoading();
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
        handleRefresh();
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
        handleRefresh();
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
    init();
  };

  const handleCreateApi = async () => {
    try {
      startLoading();
      const createData = {
        id: formData.id,
        key: formData.key,
        value: formData.value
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
        setFormData({ id: '', key: '', value: '', uid: null });
        handleRefresh();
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
        setFormData({ id: '', key: '', value: '', uid: null });
        handleRefresh();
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
        handleRefresh();
        return;
      }
      throw new Error(get(res, 'message'));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const handleSeedSystemActions = async () => {
    try {
      startLoading();
      const res = await seedSystemActions();
      if (get(res, 'statusCode') === 200) {
        present({
          message: '系统权限配置创建成功',
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        setPage(1);
        handleRefresh();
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
    console.log('newSelectedIds', newSelectedIds);
    
    setSelectedIds(newSelectedIds);
  }, []);

  // 用useCallback包装getRowId函数以避免无限循环
  const getRowId = useCallback((row: any) => row.id, []);

  // 定义表格列
  const columns = useMemo<ColumnDef<any>[]>(() => [
    {
      accessorKey: 'id',
      header: '权限ID',
      size: 130,
      cell: ({ getValue }) => (
        <IonLabel style={{ maxWidth: '120px', minWidth: '120px' }}>
          {getValue() as string}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'key',
      header: '权限键',
      size: 160,
      cell: ({ getValue }) => (
        <IonLabel style={{ maxWidth: '150px', minWidth: '150px' }}>
          {getValue() as string}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'value',
      header: '权限值',
      cell: ({ getValue }) => (
        <IonLabel style={{ minWidth: '150px' }}>
          {getValue() as string}
        </IonLabel>
      ),
    },
    {
      accessorKey: 'uid',
      header: '用户ID',
      size: 110,
      cell: ({ getValue }) => {
        const uid = getValue() as any;
        return (
          <IonLabel style={{ maxWidth: '100px', minWidth: '100px' }}>
            {typeof uid === 'object' && uid !== null
              ? (uid.username || uid.email || uid._id || '用户')
              : (uid || '系统')
            }
          </IonLabel>
        );
      },
    },
    {
      accessorKey: 'updateTime',
      header: '更新时间',
      size: 150,
      cell: ({ getValue }) => (
        <IonLabel style={{ maxWidth: '110px', minWidth: '110px' }}>
          {formatDate(getValue() as string, 'YYYY-MM-DD HH:mm')}
        </IonLabel>
      ),
    },
    {
      id: 'actions',
      header: '操作',
      size: 100,
      enableSorting: false,
      cell: ({ row }) => (
        <IonLabel className='btn-box'>
          <IonButton fill='clear' size='small' className='edit-btn' onClick={() => openEditModal(row.original)}>
            <IonIcon slot='icon-only' icon={createOutline} style={{ fontSize: '16px' }}></IonIcon>
          </IonButton>
          <IonButton fill='clear' size='small' className='delete-btn' id={`delete-${row.original.id}`}>
            <IonIcon slot='icon-only' icon={trashOutline} style={{ fontSize: '16px' }}></IonIcon>
          </IonButton>
          <IonAlert
            trigger={`delete-${row.original.id}`}
            header='确认删除'
            message='确定要删除这个权限配置吗？'
            buttons={[
              {
                text: '取消',
                role: 'cancel',
              },
              {
                text: '确定',
                role: 'confirm',
                handler: () => {
                  handleDeleteClick(row.original.id);
                },
              },
            ]}
          />
        </IonLabel>
      ),
    },
  ], []);

  const handlePageChange = async (page: number, pageSize: number) => {
    try {
      setPage(page + 1);
      setPageSize(pageSize);
      const res = await getApis({
        page: page + 1,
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
    }
  };

  return (
    <div className='api-management-container' ref={ containerRef }>
      <div className='search-box'>
        <IonSearchbar
          className='search-input'
          value={ describe }
          debounce={ 1000 }
          placeholder='搜索权限配置'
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
            setFormData({ id: '', key: '', value: '', uid: null });
            setWarnings([]);
            setTouched(false);
            setIsCreateModalOpen(true);
          } }
          shape='round'
          size='small'
        >
          <IonIcon slot='icon-only' icon={ addOutline } style={ { fontSize: '16px' } }></IonIcon>
          创建权限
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
            批量删除 ({ selectedIds.length })
          </IonButton>
        ) }
        <IonButton
          className='seed-btn'
          onClick={ handleSeedActions }
          shape='round'
          color='secondary'
          size='small'
        >
          生成权限
        </IonButton>
        <IonButton
          className='seed-system-btn'
          onClick={ handleSeedSystemActions }
          shape='round'
          color='tertiary'
          size='small'
        >
          生成系统权限
        </IonButton>
      </div>
      { selectedIds.length > 0 && (
        <div style={ { marginBottom: '10px', color: 'var(--ion-color-medium)', fontSize: '14px' } }>
          已选择 { selectedIds.length } 个权限配置
        </div>
      ) }
      <TanStackTable
        selectedIds={selectedIds}
        data={apis}
        columns={columns}
        showCheckbox={true}
        onSelectionChange={handleSelectionChange}
        getRowId={getRowId}
        enableSorting={true}
        enableFiltering={false}
        enablePagination={false}
        onSort={handleSort}
      />

      <ReactPaginate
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
            <h2>创建权限配置</h2>
            <CustomInput
              id='id'
              type='text'
              label='权限ID'
              labelPlacement='floating'
              form={ formData }
              value={ formData.id }
              setValue={ setFormData }
              setTouched={ setTouched }
              handleWarningData={ handleWarningData }
              isTouched={ isTouched }
              requiredMessage='请输入权限ID'
            />
            <CustomInput
              id='key'
              type='text'
              label='权限键'
              labelPlacement='floating'
              form={ formData }
              value={ formData.key }
              setValue={ setFormData }
              setTouched={ setTouched }
              handleWarningData={ handleWarningData }
              isTouched={ isTouched }
              requiredMessage='请输入权限键'
            />
            <CustomInput
              id='value'
              type='text'
              label='权限值'
              labelPlacement='floating'
              form={ formData }
              value={ formData.value }
              setValue={ setFormData }
              setTouched={ setTouched }
              handleWarningData={ handleWarningData }
              isTouched={ isTouched }
              requiredMessage='请输入权限值'
            />
          </div>
        </IonContent>
        <IonFooter className='ion-padding'>
          <IonButton
            className='orange-btn'
            onClick={ handleCreateApi }
            size='default'
          >
            创建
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
            取消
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
            <h2>编辑权限配置</h2>
            <CustomInput
              id='id'
              type='text'
              label='权限ID'
              labelPlacement='floating'
              form={ formData }
              value={ formData.id }
              setValue={ setFormData }
              setTouched={ setTouched }
              handleWarningData={ handleWarningData }
              isTouched={ isTouched }
              requiredMessage=''
              disabled
            />
            <CustomInput
              id='key'
              type='text'
              label='权限键'
              labelPlacement='floating'
              form={ formData }
              value={ formData.key }
              setValue={ setFormData }
              setTouched={ setTouched }
              handleWarningData={ handleWarningData }
              isTouched={ isTouched }
              requiredMessage='请输入权限键'
            />
            <CustomInput
              id='value'
              type='text'
              label='权限值'
              labelPlacement='floating'
              form={ formData }
              value={ formData.value }
              setValue={ setFormData }
              setTouched={ setTouched }
              handleWarningData={ handleWarningData }
              isTouched={ isTouched }
              requiredMessage='请输入权限值'
            />
            <CustomInput
              id='uid'
              type='text'
              label='用户ID'
              labelPlacement='floating'
              form={ formData }
              value={ typeof formData.uid === 'object' && formData.uid !== null
                ? (formData.uid._id || '')
                : (formData.uid || '')
              }
              setValue={ setFormData }
              setTouched={ setTouched }
              handleWarningData={ handleWarningData }
              isTouched={ isTouched }
              requiredMessage=''
              disabled
            />
          </div>
        </IonContent>
        <IonFooter className='ion-padding'>
          <IonButton
            className='orange-btn'
            onClick={ handleUpdateApi }
            size='default'
          >
            更新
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
            取消
          </IonButton>
        </IonFooter>
      </IonModal>

      {/* 批量删除确认弹窗 */ }
      <IonAlert
        isOpen={ showBatchDeleteAlert }
        onDidDismiss={ () => setShowBatchDeleteAlert(false) }
        header='确认批量删除'
        message={ `确定要删除选中的 ${selectedIds.length} 个权限配置吗？` }
        buttons={ [
          {
            text: '取消',
            role: 'cancel',
            handler: () => setShowBatchDeleteAlert(false)
          },
          {
            text: '确定',
            role: 'confirm',
            handler: () => {
              setShowBatchDeleteAlert(false);
              handleBatchDelete();
            },
          },
        ] }
      />
    </div>
  );
};

export default ApiManagement; 