import { get, isEmpty } from 'lodash';
import React, { useState, useEffect, useRef } from 'react';
import {
  IonLabel,
  IonButton,
  IonSearchbar,
  IonIcon,
  useIonToast,
  IonSelect,
  IonSelectOption
} from '@ionic/react';
import { refreshOutline } from 'ionicons/icons';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { addCompetence, deleteCompetence, query } from '@/api/user';
import { formatDate, maskEmail } from '@/utils/common';
import Avatar from '@/components/avatar';
import ReactPaginate from '@/components/pagination';
import { Action } from '@/type/Action';
import PaginatedSortableTable from '@/components/react-table';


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

  const renderRow = (row: any) => (
    <>
      <IonLabel style={ { maxWidth: '120px', minWidth: '120px' } }>
        { loading && <img src='image/loading.gif' className='product-image' alt='Loading...' /> }
        <Avatar docId={ row.avatar } />
        <span className='user-real-name'>{ row.realName }</span>
      </IonLabel>
      <IonLabel style={ { maxWidth: '150px', minWidth: '150px' } }>{ maskEmail(row.email) }</IonLabel>
      <IonLabel style={ { maxWidth: '50px', minWidth: '50px' } }>{ row.role }</IonLabel>
      <IonLabel style={ { minWidth: '200px' } }>
        { row.uiSecItemList && <div className='ui-secItem-list'>
          { row.uiSecItemList.map((row: any, index: number) => (
            <span key={ index } className='info-tag'>
              { row }
            </span>
          )) }
        </div>
        }
      </IonLabel>
      <IonLabel style={ { maxWidth: '110px', minWidth: '110px' } }>{ formatDate(row.updateTime, 'YYYY-MM-DD HH:mm') }</IonLabel>
      <IonLabel className='btn-box'>
        <IonButton fill='clear' size='small' className='add-api-btn add mg-r-5'>
          <IonSelect
            className='select-btn-field'
            mode='md'
            value={ row.uiSecItemList }
            multiple
            label='Add Api'
            labelPlacement='floating'
            fill='outline'
            cancelText='Clone'
            okText='OK'
            onIonChange={ (e) => {
              handleAddClick(row._id, e.detail.value)
            } }
          >
            { Object.values(Action)
              .filter((action) => !row.uiSecItemList.includes(action))
              .map((action) => (
                <IonSelectOption key={ action } value={ action }>
                  { action }
                </IonSelectOption>
              )) }
          </IonSelect>
          <span className='add-api-btn-label'>
            Add
          </span>
        </IonButton>
        <IonButton fill='clear' size='small' className='remove-api-btn remove'>
          <IonSelect
            className='select-btn-field'
            mode='md'
            value={ [] }
            multiple
            label='Remove Api'
            labelPlacement='floating'
            fill='outline'
            cancelText='Clone'
            okText='Remove'
            onIonChange={ (e) => {
              handleDetailClick(row._id, e.detail.value)
            } }
          >
            { Object.values(Action)
              .filter((action) => row.uiSecItemList.includes(action))
              .map((action) => (
                <IonSelectOption key={ action } value={ action }>
                  { action }
                </IonSelectOption>
              )) }
          </IonSelect>
          <span className='remove-api-btn-label'>
            Remove
          </span>
        </IonButton>
      </IonLabel>
    </>
  );

  const handlePageChange = async (page: number, pageSize: number) => {
    try {
      setPage(page + 1);
      setPageSize(pageSize);
      const res = await getUsers({ page: page + 1, pageSize, sortBy, sortOrder, filters: { realName: describe, email: describe, role: describe, uiSecItemList: describe } });
      setTotalPages(get(res, 'total'));
      setUsers(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    }
  };

  return (
    <>
      <div className='api-access-container' ref={ containerRef }>
        <div className='search-box'>
          <IonSearchbar
            className='search-input'
            value={ describe }
            debounce={ 1000 }
            placeholder='搜索内容'
            onIonInput={ handleInput }
            showClearButton='always'
          />
          <IonButton
            className={ `transparent-btn ${rotate ? 'rotate' : ''}` }
            onClick={ handleOnly }
            shape='round'
          >
            <IonIcon slot='icon-only' icon={ refreshOutline }></IonIcon>
          </IonButton>
        </div>
        <PaginatedSortableTable
          data={ users }
          onSort={ handleSort }
          renderHeader={ [
            {
              label: 'Name',
              id: 'realName',
              width: 130
            }, {
              label: 'Email',
              id: 'email',
              width: 160
            }, {
              label: 'Role',
              id: 'role',
              width: 65
            }, {
              label: 'Api',
              id: 'uiSecItemList'
            }, {
              label: 'UpdateTime',
              id: 'updateTime',
              width: 150
            }, {
              label: '',
              id: '',
              isSort: false,
              width: 140
            },] }
          renderRow={ renderRow }
        />
        <ReactPaginate
          initialPage={ page }
          totalPages={ totalPages }
          initPageSize={ pageSize }
          onPageChange={ handlePageChange }
          pageSizeOptions={ [1, 5, 10, 15, 20] }
        />
      </div>
    </>
  );
};

export default ApiAccess;
