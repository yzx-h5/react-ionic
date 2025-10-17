import { get } from 'lodash';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useHistory } from 'react-router-dom';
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
import { query } from '@/api/user';
import { assignUserRoles, removeUserRoles } from '@/api/user-role';
import { queryRoles } from '@/api/role';
import { formatDate, maskEmail } from '@/utils/common';
import Avatar from '@/components/avatar';
import ReactPaginate from '@/components/pagination';
import TanStackTable from '@/components/react-table';


const UserRoleManagement: React.FC = () => {
  const { t } = useTranslation();
  const history = useHistory();
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [present] = useIonToast();
  const [page, setPage] = useState(1);
  const [rotate, setRotate] = useState(false);
  const [pageSize, setPageSize] = useState(5);
  const [sortBy, setSortBy] = useState<string>('updateTime');
  const [sortOrder, setSortOrder] = useState<string>('desc');
  const [describe, setDescribe] = useState('');
  const [totalPages, setTotalPages] = useState(0);
  
  // 从角色列表中提取可用的角色选项
  const availableRoles = useMemo(() => {
    return roles?.map((role: any) => ({
      id: role.id || role._id,
      name: role.roleName || role.name, // 修正：使用 roleName
      code: role.roleCode || role.code, // 修正：使用 roleCode
      status: role.status || 'active'   // 添加状态字段
    })) || [];
  }, [roles]);

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      startLoading();
      setPage(1);
      // 加载角色数据
      await loadRoles();
      // 加载用户数据
      const res = await getUsers({ page: 1, pageSize, sortBy, sortOrder, filters: { realName: describe, email: describe, role: describe } });
      setTotalPages(get(res, 'total'));
      setUsers(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const loadRoles = async () => {
    try {
      const res = await queryRoles({
        page: 1,
        pageSize: 100, // 获取所有角色
        sortBy: 'name',
        sortOrder: 'asc',
        filters: {}
      });
      
      if (get(res, 'statusCode') === 200) {
        const roleData = get(res, 'data.records', []);
        setRoles(Array.isArray(roleData) ? roleData : []);
      }
    } catch (ex: any) {
      console.error(t('role.loadFailed'), ex);
      setRoles([]);
    }
  };

  const getUsers = async ({ page = 1, pageSize = 10, sortBy = 'updateTime', sortOrder = 'desc', filters = { realName: '', email: '', role: '' } }): Promise<any> => {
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

  const handleExport = async (): Promise<any[]> => {
    try {
      startLoading();
      const res = await getUsers({ page: 1, pageSize: 999999, sortBy, sortOrder });
      return get(res, 'records', []);
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
      return [];
    } finally {
      stopLoading();
    }
  };

  const handleRemoveRoles = async (userId: string, roleIds: string[]) => {
    try {
      startLoading();
      const res = await removeUserRoles({ userId, roleIds });
      if (get(res, 'statusCode') === 200) {
        present({
          message: t('role.removeSuccess'),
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

  const handleAssignRoles = async (userId: string, roleIds: string[]) => {
    try {
      startLoading();
      const res = await assignUserRoles({ userId, roleIds });
      if (get(res, 'statusCode') === 200) {
        present({
          message: t('role.assignSuccess'),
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

  const handleInput = async (ev: Event) => {
    let queryText = '';
    const target = ev.target as HTMLIonSearchbarElement;
    if (target) queryText = target.value!.toLowerCase();
    setDescribe(queryText);
    try {
      setPage(1);
      const res = await getUsers({ page: 1, pageSize, sortBy, sortOrder, filters: { realName: queryText, email: queryText, role: queryText } });
      setTotalPages(get(res, 'total'));
      setUsers(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    }
  };

  const handleRefresh = async () => {
    setRotate(true);
    setTimeout(() => setRotate(false), 500);
    init();
  };

  // 获取用户当前角色名称
  const getUserRoleNames = (userRoles: any[]) => {
    if (!Array.isArray(userRoles)) return [];
    return userRoles.map(role => {
      // 修正：访问嵌套的 roleId 对象
      const roleInfo = role.roleId || role;
      return roleInfo.roleName || roleInfo.name || roleInfo.code || '';
    }).filter(Boolean);
  };

  // 获取用户当前角色ID
  const getUserRoleIds = (userRoles: any[]) => {
    if (!Array.isArray(userRoles)) return [];
    return userRoles.map(role => {
      // 修正：访问嵌套的 roleId 对象
      const roleInfo = role.roleId || role;
      return roleInfo.id || roleInfo._id || '';
    }).filter(Boolean);
  };

  // 处理角色标签点击事件，跳转到角色权限分配页面
  const handleRoleClick = (userRoles: any[], clickedRoleName: string) => {
    if (!Array.isArray(userRoles)) return;
    
    // 找到被点击的角色信息
    const clickedRole = userRoles.find(role => {
      const roleInfo = role.roleId || role;
      const roleName = roleInfo.roleName || roleInfo.name || roleInfo.code || '';
      return roleName === clickedRoleName;
    });

    if (clickedRole) {
      const roleInfo = clickedRole.roleId || clickedRole;
      const roleId = roleInfo.id || roleInfo._id;
      if (roleId) {
        history.push(`/dashboard/role-permission-assign?roleId=${roleId}`);
      }
    }
  };

  // 定义表格列
  const columns = useMemo<ColumnDef<any>[]>(() => [
    {
      id: 'avatar',
      accessorKey: 'avatar',
      header: '',
      enableSorting: false,
      size: 80,
      cell: ({ row }) => (
        <IonLabel style={{ maxWidth: '100px', minWidth: '100px'}}>
          <Avatar className='api-access-avatar' docId={row.original.avatar}  enablePreview={ true }/>
        </IonLabel>
      ),
    },
    {
      accessorKey: 'email',
      header: t('user.email'),
      size: 110,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '110px', minWidth: '110px' } }>
          { maskEmail(getValue() as string) }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'realName',
      header: t('user.name'),
      size: 80,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '0px', minWidth: '90px' } }>
          { getValue() as string || t('user.notSet') }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'roles',
      header: t('user.role'),
      size: 190,
      cell: ({ getValue, row }) => {
        const userRoles = getValue() as any[] || [];
        const roleNames = getUserRoleNames(userRoles);
        return (
          <IonLabel style={ { maxWidth: '190px', minWidth: '190px' } }>
            { roleNames.length > 0 ? (
              <div className='api-access-ui-secItem-list'>
                { roleNames.map((roleName: string, index: number) => (
                  <span 
                    key={ index } 
                    className='api-access-info-tag api-access-role-tag-clickable'
                    onClick={() => handleRoleClick(userRoles, roleName)}
                  >
                    { roleName }
                  </span>
                )) }
              </div>
            ) : (
              <span style={{ color: '#999' }}>{t('role.noRole')}</span>
            ) }
          </IonLabel>
        );
      },
    },
    {
      accessorKey: 'updateTime',
      header: t('user.updateTime'),
      size: 110,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '110px', minWidth: '110px' } }>
          { formatDate(getValue() as string, 'YYYY-MM-DD HH:mm') }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'status',
      header: t('role.status'),
      size: 50,
      cell: ({ row }) => {
        const status = row.original.status || 'active';
        return (
          <IonLabel style={{ 
            maxWidth: '50px', 
            minWidth: '50px', 
            color: status === 'active' ? '#52c41a' : '#ff4d4f'
          }}>
            {status === 'active' ? t('role.active') : t('role.inactive')}
          </IonLabel>
        );
      },
    },
    {
      id: 'actions',
      header: t('dashboard.actions'),
      size: 60,
      enableSorting: false,
      cell: ({ row }) => {
        const userRoles = row.original.roles || [];
        const userRoleIds = getUserRoleIds(userRoles);
        return (
          <IonLabel className='btn-box'>
            <IonButton fill='clear' size='small' className='api-access-edit-btn'>
              <IonSelect
                className='api-access-select-btn-field'
                mode='md'
                value={ [] }
                multiple
                label={t('role.assignRole')}
                labelPlacement='floating'
                fill='outline'
                cancelText={t('common.cancel')}
                okText={t('common.ok')}
                onIonChange={ (e) => {
                  if (e.detail.value && e.detail.value.length > 0) {
                    handleAssignRoles(row.original._id, e.detail.value);
                  }
                } }
              >
                { availableRoles
                  .filter((role: any) => !userRoleIds.includes(role.id) && role.status === 'active')
                  .map((role: any) => (
                    <IonSelectOption key={ role.id } value={ role.id }>
                      { role.name }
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
                label={t('role.removeRole')}
                labelPlacement='floating'
                fill='outline'
                cancelText={t('common.cancel')}
                okText={t('common.delete')}
                onIonChange={ (e) => {
                  if (e.detail.value && e.detail.value.length > 0) {
                    handleRemoveRoles(row.original._id, e.detail.value);
                  }
                } }
              >
                { userRoleIds.map((roleId: string) => {
                  const role = availableRoles.find((r: any) => r.id === roleId);
                  return role ? (
                    <IonSelectOption key={ roleId } value={ roleId }>
                      { role.name }
                    </IonSelectOption>
                  ) : null;
                }) }
              </IonSelect>
              <IonIcon slot="icon-only" icon={ trashOutline } style={ { fontSize: '16px' } }></IonIcon>
            </IonButton>
          </IonLabel>
        );
      },
    },
  ], [loading, availableRoles]);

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
          role: describe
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
          placeholder={t('user.searchPlaceholder')}
          onIonInput={ handleInput }
          showClearButton='always'
        />
        <IonButton
          className={ `api-access-transparent-btn ${rotate ? 'api-access-rotate' : ''}` }
          onClick={ handleRefresh }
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
        excelFileName={t('user.userRoleManagement')}
        onExport={ handleExport }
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

export default UserRoleManagement;
