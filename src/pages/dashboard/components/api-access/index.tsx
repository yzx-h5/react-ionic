import { get } from 'lodash';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  IonLabel,
  IonButton,
  IonSearchbar,
  IonIcon,
  useIonToast,
  IonSelect,
  IonSelectOption
} from '@ionic/react';
import { refreshOutline, addOutline, trashOutline } from 'ionicons/icons';
import { ColumnDef } from '@tanstack/react-table';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { addCompetence, deleteCompetence, query } from '@/api/user';
import { formatDate, maskEmail } from '@/utils/common';
import Avatar from '@/components/avatar';
import ReactPaginate from '@/components/pagination';
import TanStackTable from '@/components/react-table';


const ApiAccess: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [users, setUsers] = useState<any[]>([]);
  const [present] = useIonToast();
  const [page, setPage] = useState(1);
  const [rotate, setRotate] = useState(false);
  const [pageSize, setPageSize] = useState(5);
  const [sortBy, setSortBy] = useState<string>('updateTime');
  const [sortOrder, setSortOrder] = useState<string>('desc');
  const [describe, setDescribe] = useState('');
  const [totalPages, setTotalPages] = useState(0);
  
  // 从store中获取API配置
  const apiConfigs = useSelector((state: any) => state.apiConfigs);
  
  // 从API配置中提取所有的value作为可用的actions
  const availableActions = useMemo(() => {
    return apiConfigs?.map((config: any) => config.value).filter(Boolean) || [];
  }, [apiConfigs]);

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      startLoading();
      setPage(1);
      const res = await getUsers({ page: 1, pageSize, sortBy, sortOrder, filters: { realName: describe, email: describe, role: describe, uiSecItemList: describe } });
      setTotalPages(get(res, 'total'));
      setUsers(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const getUsers = async ({ page = 1, pageSize = 10, sortBy = 'updateTime', sortOrder = 'desc', filters = { realName: '', email: '', role: '', uiSecItemList: '' } }): Promise<any> => {
    try {
      setLoading(true);
      startLoading();
      const res = await query({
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
      const res = await getUsers({ page: 1, pageSize, sortBy, sortOrder });
      setTotalPages(get(res, 'total'));
      setUsers(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const handleDetailClick = async (id: string, uiSecItemList: []) => {
    try {
      startLoading();
      const res = await deleteCompetence({ id, uiSecItemList });
      if (get(res, 'statusCode') === 200) {
        present({
          message: get(res, 'message'),
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        handleOnly();
        return
      }
      throw new Error(get(res, 'message'));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const handleAddClick = async (id: string, uiSecItemList: []) => {
    try {
      startLoading();
      const res = await addCompetence({ id, uiSecItemList });
      if (get(res, 'statusCode') === 200) {
        present({
          message: get(res, 'message'),
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        handleOnly();
        return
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
      const res = await getUsers({ page: 1, pageSize, sortBy, sortOrder, filters: { realName: queryText, email: queryText, role: queryText, uiSecItemList: queryText } });
      setTotalPages(get(res, 'total'));
      setUsers(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    }
  };

  const handleOnly = async () => {
    setRotate(true);
    setTimeout(() => setRotate(false), 500);
    init();
  };

  // 定义表格列
  const columns = useMemo<ColumnDef<any>[]>(() => [
    {
      accessorKey: 'avatar',
      header: 'Avatar',
      size: 130,
      cell: ({ row }) => (
        <IonLabel style={{ maxWidth: '120px', minWidth: '120px'}}>
          <Avatar className='api-access-avatar' docId={row.original.avatar} />
        </IonLabel>
      ),
    },
    {
      accessorKey: 'email',
      header: 'Email',
      size: 120,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '150px', minWidth: '150px' } }>
          { maskEmail(getValue() as string) }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'role',
      header: 'Role',
      size: 65,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '50px', minWidth: '50px' } }>
          { getValue() as string }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'uiSecItemList',
      header: 'Api',
      size: 195,
      cell: ({ getValue }) => {
        const uiSecItemList = getValue() as string[];
        return (
          <IonLabel style={ { maxWidth: '200px', minWidth: '200px' } }>
            { uiSecItemList && (
              <div className='api-access-ui-secItem-list'>
                { uiSecItemList.map((item: string, index: number) => (
                  <span key={ index } className='api-access-info-tag'>
                    { item }
                  </span>
                )) }
              </div>
            ) }
          </IonLabel>
        );
      },
    },
    {
      accessorKey: 'updateTime',
      header: 'UpdateTime',
      size: 151,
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
      cell: ({ row }) => {
        // 根据用户的角色或其他条件来确定状态，如果没有status字段则根据条件推断
        const status = row.original.status || (row.original.role ? 'active' : 'inactive');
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
      header: 'Actions',
      size: 100,
      enableSorting: false,
      cell: ({ row }) => (
        <IonLabel className='btn-box'>
          <IonButton fill='clear' size='small' className='api-access-edit-btn'>
            <IonSelect
              className='api-access-select-btn-field'
              mode='md'
              value={ row.original.uiSecItemList }
              multiple
              label='Add Api'
              labelPlacement='floating'
              fill='outline'
              cancelText='Clone'
              okText='OK'
              onIonChange={ (e) => {
                handleAddClick(row.original._id, e.detail.value);
              } }
            >
              { availableActions
                .filter((action: string) => !row.original.uiSecItemList.includes(action))
                .map((action: string) => (
                  <IonSelectOption key={ action } value={ action }>
                    { action }
                  </IonSelectOption>
                )) }
            </IonSelect>
            <IonIcon slot="icon-only" icon={ addOutline } style={ { fontSize: '16px' } }></IonIcon>
          </IonButton>
          <IonButton fill='clear' size='small' className='api-access-api-btn'>
            <IonSelect
              className='api-access-select-btn-field'
              mode='md'
              value={ [] }
              multiple
              label='Remove Api'
              labelPlacement='floating'
              fill='outline'
              cancelText='Clone'
              okText='Remove'
              onIonChange={ (e) => {
                handleDetailClick(row.original._id, e.detail.value);
              } }
            >
              { row.original.uiSecItemList
                .filter((action: string) => availableActions.includes(action))
                .map((action: string) => (
                  <IonSelectOption key={ action } value={ action }>
                    { action }
                  </IonSelectOption>
                )) }
            </IonSelect>
            <IonIcon slot="icon-only" icon={ trashOutline } style={ { fontSize: '16px' } }></IonIcon>
          </IonButton>
        </IonLabel>
      ),
    },
  ], [loading, availableActions]);

  const handlePageChange = async (page: number, pageSize: number) => {
    try {
      setPage(page + 1);
      setPageSize(pageSize);
      const res = await getUsers({
        page: page + 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          realName: describe,
          email: describe,
          role: describe,
          uiSecItemList: describe
        }
      });
      setTotalPages(get(res, 'total'));
      setUsers(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    }
  };

  return (
    <div className='api-access-container' ref={ containerRef }>
      <div className='api-access-search-box'>
        <IonSearchbar
          className='api-access-search-input'
          value={ describe }
          debounce={ 1000 }
          placeholder='搜索内容'
          onIonInput={ handleInput }
          showClearButton='always'
        />
        <IonButton
          className={ `api-access-transparent-btn ${rotate ? 'api-access-rotate' : ''}` }
          onClick={ handleOnly }
          shape='round'
        >
          <IonIcon slot='icon-only' icon={ refreshOutline }></IonIcon>
        </IonButton>
      </div>
      <TanStackTable
        data={ users }
        columns={ columns }
        showCheckbox={ false }
        enableSorting={ true }
        enableFiltering={ false }
        enablePagination={ false }
        onSort={ handleSort }
        enableExcelExport={ true }
        excelFileName="API访问数据"
      />
      <ReactPaginate
        key={`pagination-${totalPages}`}
        className='mg-t-10'
        initialPage={ page }
        totalPages={ totalPages }
        initPageSize={ pageSize }
        onPageChange={ handlePageChange }
        pageSizeOptions={ [1, 5, 10, 15, 20] }
      />
    </div>
  );
};

export default ApiAccess;
