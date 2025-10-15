import { get } from 'lodash';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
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
import { ColumnDef } from '@tanstack/react-table';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { adminQuery } from '@/api/products';
import { formatDate } from '@/utils/common';
import Avatar from '@/components/avatar';
import ReactPaginate from '@/components/pagination';
import TanStackTable from '@/components/react-table';
import PostStatus from '@/components/post-status';
import { PostStatusEnum } from '@/types/PostStatus';



const ProductAudit: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [products, setProducts] = useState<any[]>([]);
  const [present] = useIonToast();
  const [page, setPage] = useState(1);
  const [rotate, setRotate] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<string>('updateTime');
  const [sortOrder, setSortOrder] = useState<string>('desc');
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [totalPages, setTotalPages] = useState(0);

  const history = useHistory();
  const location = useLocation();

  useEffect(() => {
    init();
  }, []);

  // 监听路由变化，当从审核详情页面返回时自动刷新列表
  useEffect(() => {
    const currentPath = location.pathname;
    const isAuditListPage = currentPath === '/dashboard/product-audit';

    // 只有当确实在审核列表页面，且不是初次加载时才刷新
    if (isAuditListPage && products.length > 0) {
      // 延迟一点时间执行刷新，确保页面稳定
      const timeoutId = setTimeout(() => {
        init();
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [location.pathname]);

  // 添加页面可见性监听，处理浏览器标签页切换的情况
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        const currentPath = location.pathname;
        if (currentPath === '/dashboard/product-audit') {
          // 页面重新可见时刷新数据
          init();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const init = async () => {
    try {
      startLoading();
      setPage(1);
      const res = await getProducts({
        page: 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          productName: searchText,
          status: statusFilter
        }
      });
      setTotalPages(get(res, 'total'));
      setProducts(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const getProducts = async ({
    page = 1,
    pageSize = 10,
    sortBy = 'updateTime',
    sortOrder = 'desc',
    filters = { productName: '', status: '' }
  }): Promise<any> => {
    try {
      setLoading(true);
      startLoading();
      const res = await adminQuery({
        page,
        pageSize,
        sortBy,
        sortOrder,
        filters
      });
      return res.data;
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
      return { records: [], total: 0 };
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
      const res = await getProducts({
        page: 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          productName: searchText,
          status: statusFilter
        }
      });
      setTotalPages(get(res, 'total'));
      setProducts(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const handleExport = async (): Promise<any[]> => {
    try {
      startLoading();
      const res = await getProducts({
        page: 1,
        pageSize: 999999,
        sortBy,
        sortOrder,
        filters: {
          productName: searchText,
          status: statusFilter
        }
      });
      return get(res, 'records', []);
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
      return [];
    } finally {
      stopLoading();
    }
  };

  const handleInput = async (ev: Event) => {
    let queryText = '';
    const target = ev.target as HTMLIonSearchbarElement;
    if (target) queryText = target.value!.toLowerCase();
    setSearchText(queryText);
    try {
      setPage(1);
      const res = await getProducts({
        page: 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          productName: queryText,
          status: statusFilter
        }
      });
      setTotalPages(get(res, 'total'));
      setProducts(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    }
  };

  const handleStatusFilterChange = async (status: string) => {
    setStatusFilter(status);
    try {
      setPage(1);
      const res = await getProducts({
        page: 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          productName: searchText,
          status: status
        }
      });
      setTotalPages(get(res, 'total'));
      setProducts(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    }
  };

  const handleRefresh = async () => {
    setRotate(true);
    setTimeout(() => setRotate(false), 500);
    init();
  };

  const handleAuditClick = (product: any) => {
    history.push(`/dashboard/product-audit-detail/${product.pid}`);
  };



  // 定义表格列
  const columns = useMemo<ColumnDef<any>[]>(() => [
    {
      id: 'thumbnail',
      accessorKey: 'docId',
      header: '',
      enableSorting: false,
      size: 60,
      cell: ({ row }) => (
        <IonLabel style={ { maxWidth: '120px', minWidth: '120px' } }>
          <Avatar className='api-access-avatar' docId={ row.original.thumbnail } shape={ 'square' } enablePreview={ true } />
        </IonLabel>
      ),
    },
    {
      accessorKey: 'productName',
      header: '标题',
      size: 100,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '120px', minWidth: '120px' } }>
          { getValue() as string || '未设置' }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'user.realName',
      header: '用户',
      size: 120,
      cell: ({ getValue, row }) => (
        <IonLabel style={ { maxWidth: '70px', minWidth: '70px' } }>
          { getValue() as string || '未知' }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'status',
      header: '状态',
      size: 100,
      cell: ({ row }) => (
        <IonLabel style={ { maxWidth: '100px', minWidth: '100px' } }>
          <PostStatus status={ row.original.status } isPublic={ row.original.isPublic } pid={ row.original.pid } />
        </IonLabel>
      ),
    },
    {
      accessorKey: 'createdTime',
      header: '创建时间',
      size: 120,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '100px', minWidth: '100px' } }>
          { formatDate(getValue() as string, 'YYYY-MM-DD HH:mm') }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'updateTime',
      header: '更新时间',
      size: 120,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '100px', minWidth: '100px' } }>
          { formatDate(getValue() as string, 'YYYY-MM-DD HH:mm') }
        </IonLabel>
      ),
    },
    {
      id: 'actions',
      header: '操作',
      size: 100,
      enableSorting: false,
      cell: ({ row }) => {
        const isUnderReview = [PostStatusEnum.UNDER_REVIEW, PostStatusEnum.REJECTED].includes(row.original.status) && row.original.reviewNote;
        return (
          <IonLabel className='audit-btn-box'>
            <IonButton
              fill='clear'
              size='small'
              className={ isUnderReview ? 'audit-btn audit-btn-review' : 'audit-btn audit-btn-view' }
              onClick={ () => handleAuditClick(row.original) }
            >
              { isUnderReview ? '审核' : '查看' }
            </IonButton>
          </IonLabel>
        );
      },
    },
  ], [loading]);

  const handlePageChange = async (page: number, pageSize: number) => {
    try {
      setPage(page + 1);
      setPageSize(pageSize);
      const res = await getProducts({
        page: page + 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          productName: searchText,
          status: statusFilter
        }
      });
      setTotalPages(get(res, 'total'));
      setProducts(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    }
  };

  return (
    <div className='product-audit-container' ref={ containerRef }>
      <div className='product-audit-header'>
        <div className='product-audit-search-box'>
          <IonSearchbar
            className='product-audit-search-input'
            value={ searchText }
            debounce={ 1000 }
            placeholder='搜索产品名称'
            onIonInput={ handleInput }
            showClearButton='always'
          />
          <IonButton
            className={ `product-audit-refresh-btn ${rotate ? 'product-audit-rotate' : ''}` }
            onClick={ handleRefresh }
            shape='round'
          >
            <IonIcon slot='icon-only' icon={ refreshOutline } />
          </IonButton>
          <IonSelect
            placeholder='选择状态'
            value={ statusFilter }
            onIonChange={ e => handleStatusFilterChange(e.detail.value) }
            className='product-audit-status-select'
            mode='md'
            label='state'
            interface={ window.innerWidth < 765 ? 'alert' : 'popover' }
            labelPlacement='floating'
            fill='outline'
          >
            <IonSelectOption value=''>全部状态</IonSelectOption>
            <IonSelectOption value={ PostStatusEnum.DRAFT }>草稿</IonSelectOption>
            <IonSelectOption value={ PostStatusEnum.UNDER_REVIEW }>待审核</IonSelectOption>
            <IonSelectOption value={ PostStatusEnum.APPROVED }>审核通过</IonSelectOption>
            <IonSelectOption value={ PostStatusEnum.REJECTED }>审核拒绝</IonSelectOption>
          </IonSelect>
        </div>
      </div>

      <TanStackTable
        data={ products }
        columns={ columns }
        showCheckbox={ false }
        enableSorting={ true }
        enableFiltering={ false }
        enablePagination={ false }
        onSort={ handleSort }
        enableExcelExport={ true }
        excelFileName='产品审核数据'
        onExport={ handleExport }
      />

      <ReactPaginate
        key={ `pagination-${totalPages}` }
        className='mg-t-10'
        initialPage={ page }
        totalPages={ totalPages }
        initPageSize={ pageSize }
        onPageChange={ handlePageChange }
        pageSizeOptions={ [5, 10, 15, 20, 30] }
      />
    </div>
  );
};

export default ProductAudit; 