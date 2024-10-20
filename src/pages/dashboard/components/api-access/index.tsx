import { get, isEmpty } from 'lodash';
import React, { useState, useEffect, useRef } from 'react';
import {
  IonLabel,
  IonButton
} from '@ionic/react';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { query } from '@/api/user';
import { formatDate } from '@/utils/common';
import Avatar from '@/components/avatar';
import PaginatedSortableTable from '@/components/react-table';


const ApiAccess: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [users, setUsers] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<string>('updateTime');
  const [sortOrder, setSortOrder] = useState<string>('desc');
  const [describe, setDescribe] = useState('');

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      startLoading();
      setPage(1);
      const res = await getUsers({ page: 1, pageSize, sortBy, sortOrder });
      setUsers(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const getUsers = async ({ page = 1, pageSize = 10, sortBy = 'updateTime', sortOrder = 'desc', filters = {} }): Promise<any> => {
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
      setUsers(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const handleDetailClick = (row: any) => {
    console.log(`Detail clicked for ID: ${row}`);
  };

  const handleEditClick = (row: any) => {
    console.log(JSON.stringify(row, null, 2));
  };

  const renderRow = (row: any) => (
    <>
      <IonLabel style={ { maxWidth: '120px', minWidth: '120px' } }>
      { loading && <img src='image/loading.gif' className='product-image' alt='Loading...' /> }
        <Avatar docId={ row.avatar }/>
        <span className='user-real-name'>{ row.realName }</span>
      </IonLabel>
      <IonLabel style={ { maxWidth: '150px', minWidth: '150px' } }>{ row.email }</IonLabel>
      <IonLabel style={ { maxWidth: '50px', minWidth: '50px' } }>{ row.role }</IonLabel>
      <IonLabel style={ { minWidth: '200px' } }>{ row.uiSecItemList }</IonLabel>
      <IonLabel style={ { maxWidth: '130px', minWidth: '130px' } }>{ formatDate(row.updateTime, 'YYYY-MM-DD HH:mm') }</IonLabel>
      <IonLabel className='btn-box'>
        <IonButton fill='clear' size='small' className='card-btn add mg-r-5' onClick={ () => handleDetailClick(row) }>Add API</IonButton>
        <IonButton fill='clear' size='small' className='card-btn delete' onClick={ () => handleEditClick(row) }>Remove API</IonButton>
      </IonLabel>
    </>
  );

  return (
    <>
      <div className='api-access-container' ref={ containerRef }>
        { !isEmpty(users) && <PaginatedSortableTable
          data={ users }
          onSort={ handleSort }
          renderHeader={ [
            {
              label: 'name',
              id: 'realName',
              width: 130
            }, {
              label: 'email',
              id: 'email',
              width: 160
            }, {
              label: 'role',
              id: 'role',
              width: 60
            }, {
              label: 'api list',
              id: 'uiSecItemList'
            }, {
              label: 'updateTime',
              id: 'updateTime',
              width: 150
            }, {
              label: '',
              id: '',
              isSort: false,
              width: 170
            },] }
          renderRow={ renderRow }
        />
        }
      </div>
    </>
  );
};

export default ApiAccess;
