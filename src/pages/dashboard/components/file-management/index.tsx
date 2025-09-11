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
} from '@ionic/react';
import { refreshOutline, trashOutline } from 'ionicons/icons';
import { ColumnDef } from '@tanstack/react-table';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { queryFiles, deleteById, batchDeleteFiles } from '@/api/upload';
import Avatar from '@/components/avatar';
import { formatDate, deleteImage } from '@/utils/common';
import ReactPaginate from '@/components/pagination';
import TanStackTable from '@/components/react-table';
import { SETPAGESIZE } from '@/redux/type';
import { DocumentState } from '@/types/DocumentState';

const FileManagement: React.FC = () => {
  const dispatch = useDispatch();
  const pageSize = useSelector((state: any) => state.pageSize);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [files, setFiles] = useState<any[]>([]);
  const [present] = useIonToast();
  const [page, setPage] = useState(1);
  const [rotate, setRotate] = useState(false);
  const [sortBy, setSortBy] = useState<string>('updateTime');
  const [sortOrder, setSortOrder] = useState<string>('desc');
  const [describe, setDescribe] = useState('');
  const [totalPages, setTotalPages] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showBatchDeleteAlert, setShowBatchDeleteAlert] = useState(false);
  const [showSingleDeleteAlert, setShowSingleDeleteAlert] = useState(false);
  const [deletingFileId, setDeletingFileId] = useState<string>('');
  const [showReviewNoteAlert, setShowReviewNoteAlert] = useState(false);
  const [currentReviewNote, setCurrentReviewNote] = useState<string>('');

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      startLoading();
      setPage(1);
      const res = await getFiles({
        page: 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: {}
      });
      setTotalPages(get(res, 'total'));
      setFiles(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const getFiles = async ({
    page = 1,
    pageSize = 10,
    sortBy = 'pid',
    sortOrder = 'asc',
    filters = {}
  }): Promise<any> => {
    try {
      setLoading(true);
      startLoading();
      const res = await queryFiles({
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
      const res = await getFiles({
        page: 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: {}
      });
      setTotalPages(get(res, 'total'));
      setFiles(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const openSingleDeleteAlert = (docId: string) => {
    setDeletingFileId(docId);
    setShowSingleDeleteAlert(true);
  };

  const openReviewNoteAlert = (reviewNote: string) => {
    setCurrentReviewNote(reviewNote || '暂无拒绝原因');
    setShowReviewNoteAlert(true);
  };

  const handleDeleteClick = async (docId: string) => {
    try {
      startLoading();
      const res = await deleteById({ docId });
      if (get(res, 'statusCode') === 200) {
        // 同步删除IndexedDB中的缓存图片
        try {
          await deleteImage(docId);
        } catch (dbError) {
          console.warn('删除IndexedDB缓存失败:', dbError);
        }
        
        present({
          message: get(res, 'message', '文件删除成功'),
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        setSelectedIds([]);
        handleSmartRefresh();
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
      const res = await batchDeleteFiles({ docIds: selectedIds });
      if (get(res, 'statusCode') === 200) {
        // 同步删除IndexedDB中的缓存图片
        try {
          await Promise.all(selectedIds.map(docId => deleteImage(docId)));
        } catch (dbError) {
          console.warn('批量删除IndexedDB缓存失败:', dbError);
        }
        
        present({
          message: get(res, 'message', '文件批量删除成功'),
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        setSelectedIds([]);
        handleSmartRefresh();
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
      const res = await getFiles({
        page: 1,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          fileName: queryText,
          docId: queryText
        }
      });
      setTotalPages(get(res, 'total'));
      setFiles(get(res, 'records', []));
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
      const res = await getFiles({
        page,
        pageSize,
        sortBy,
        sortOrder,
        filters: {
          fileName: describe,
          docId: describe
        }
      });
      const newTotalPages = get(res, 'total');
      const newRecords = get(res, 'records', []);
      
      // 如果当前页没有数据且不是第一页，则跳到前一页
      if (newRecords.length === 0 && page > 1) {
        const newPage = page - 1;
        setPage(newPage);
        const retryRes = await getFiles({
          page: newPage,
          pageSize,
          sortBy,
          sortOrder,
          filters: {
            fileName: describe,
            docId: describe
          }
        });
        setTotalPages(get(retryRes, 'total'));
        setFiles(get(retryRes, 'records', []));
      } else {
        setTotalPages(newTotalPages);
        setFiles(newRecords);
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  // 选择处理
  const handleSelectionChange = useCallback((newSelectedIds: string[]) => {
    setSelectedIds(newSelectedIds);
  }, []);

  // 用useCallback包装getRowId函数以避免无限循环
  const getRowId = useCallback((row: any) => {
    // 直接使用docId（确保后端docId绝对唯一）
    return row.docId || `row_${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  // 定义表格列
  const columns = useMemo<ColumnDef<any>[]>(() => [
    {
      id: 'avatar',
      accessorKey: 'docId',
      header: '',
      enableSorting: false,
      size: 60,
      cell: ({ row }) => (
        <IonLabel style={ { maxWidth: '120px', minWidth: '120px' } }>
          <Avatar className='api-access-avatar' docId={ row.original.docId } shape={ 'square'} enablePreview={ true } />
        </IonLabel>
      ),
    },
    {
      accessorKey: 'docId',
      header: 'Doc Id',
      enableSorting: false,
      size: 200,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '180px', minWidth: '180px', fontSize: '12px' } }>
          { getValue() as string }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'name',
      header: 'Name',
      size: 200,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '180px', minWidth: '180px' } }>
          { getValue() as string }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'type',
      header: 'Type',
      size: 120,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '100px', minWidth: '100px' } }>
          { getValue() as string }
        </IonLabel>
      ),
    },
    {
      accessorKey: 'state',
      header: 'State',
      size: 120,
      cell: ({ getValue, row }) => {
        const state = getValue() as DocumentState;
        const reviewNote = row.original.reviewNote;
        const getStateDisplay = (state: DocumentState) => {
          switch (state) {
            case DocumentState.PENDING:
              return { text: '审核中', color: '#ffa500' };
            case DocumentState.REJECTED:
              return { text: '拒绝,查看原因', color: '#ff4444' };
            case DocumentState.APPROVED:
              return { text: '已通过', color: '#28a745' };
            default:
              return { text: '未知', color: '#6c757d' };
          }
        };
        const stateDisplay = getStateDisplay(state);
        const isRejected = state === DocumentState.REJECTED;
        return (
          <IonLabel style={ { maxWidth: '100px', minWidth: '100px' } }>
            <span 
              style={ { 
                color: stateDisplay.color, 
                fontWeight: '500',
                padding: '2px 8px',
                borderRadius: '4px',
                backgroundColor: `${stateDisplay.color}20`,
                fontSize: '12px',
                cursor: isRejected ? 'pointer' : 'default'
              } }
              onClick={ isRejected ? () => openReviewNoteAlert(reviewNote) : undefined }
              title={ isRejected ? '点击查看拒绝原因' : undefined }
            >
              { stateDisplay.text }
            </span>
          </IonLabel>
        );
      },
    },
    {
      accessorKey: 'size',
      header: 'Size',
      size: 120,
      cell: ({ getValue }) => {
        const size = getValue() as number;
        const formatSize = (bytes: number) => {
          if (bytes === 0) return '0 B';
          const k = 1024;
          const sizes = ['B', 'KB', 'MB', 'GB'];
          const i = Math.floor(Math.log(bytes) / Math.log(k));
          return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
        };
        return (
          <IonLabel style={ { maxWidth: '100px', minWidth: '100px' } }>
            { formatSize(size || 0) }
          </IonLabel>
        );
      },
    },
    {
      accessorKey: 'updateTime',
      header: 'UpdateTime',
      size: 150,
      cell: ({ getValue }) => (
        <IonLabel style={ { maxWidth: '130px', minWidth: '130px' } }>
          { formatDate(getValue() as string, 'YYYY-MM-DD HH:mm') }
        </IonLabel>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      size: 100,
      enableSorting: false,
      cell: ({ row }) => (
        <IonLabel className='file-management-btn-box'>
          <IonButton fill='clear' size='small' className='delete-btn' onClick={ () => openSingleDeleteAlert(row.original.docId) }>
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
      const res = await getFiles({
        page: page + 1,
        pageSize: newPageSize,
        sortBy,
        sortOrder,
        filters: {
          fileName: describe,
          docId: describe
        }
      });
      setTotalPages(get(res, 'total'));
      setFiles(get(res, 'records', []));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    }
  };

  return (
    <div className='file-management-container' ref={ containerRef }>
      <div className='search-box'>
        <IonSearchbar
          className='search-input'
          value={ describe }
          debounce={ 1000 }
          placeholder='搜索文件名或文件ID'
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
        { selectedIds.length > 0 && files.length > 0 && (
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
      </div>
      <TanStackTable
        selectedIds={ selectedIds }
        data={ files }
        columns={ columns }
        showCheckbox={ true }
        onSelectionChange={ handleSelectionChange }
        getRowId={ getRowId }
        enableSorting={ true }
        enableFiltering={ false }
        enablePagination={ false }
        onSort={ handleSort }
        enableExcelExport={ true }
        excelFileName="文件管理数据"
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

      {/* 单个删除确认弹窗 */ }
      <IonAlert
        isOpen={ showSingleDeleteAlert }
        onDidDismiss={ () => setShowSingleDeleteAlert(false) }
        header='确认删除'
        message='您确定要删除此文件吗？'
        buttons={ [
          {
            text: '取消',
            role: 'cancel',
            handler: () => setShowSingleDeleteAlert(false)
          },
          {
            text: '确认',
            role: 'confirm',
            handler: () => {
              setShowSingleDeleteAlert(false);
              handleDeleteClick(deletingFileId);
            },
          },
        ] }
      />

      {/* 批量删除确认弹窗 */ }
      <IonAlert
        isOpen={ showBatchDeleteAlert }
        onDidDismiss={ () => setShowBatchDeleteAlert(false) }
        header='确认批量删除'
        message={ `您确定要删除选中的 ${selectedIds.length} 个文件吗？` }
        buttons={ [
          {
            text: '取消',
            role: 'cancel',
            handler: () => setShowBatchDeleteAlert(false)
          },
          {
            text: '确认',
            role: 'confirm',
            handler: () => {
              setShowBatchDeleteAlert(false);
              handleBatchDelete();
            },
          },
        ] }
      />

      {/* 查看拒绝原因弹窗 */ }
      <IonAlert
        isOpen={ showReviewNoteAlert }
        onDidDismiss={ () => setShowReviewNoteAlert(false) }
        header='拒绝原因'
        message={ currentReviewNote }
        buttons={ [
          {
            text: '确定',
            role: 'confirm',
            handler: () => setShowReviewNoteAlert(false)
          }
        ] }
      />
    </div>
  );
};

export default FileManagement; 