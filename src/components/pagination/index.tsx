import React, { useState, useEffect, useCallback } from 'react';
import ReactPaginate from 'react-paginate';
import {
  IonSelect,
  IonSelectOption,
  IonInput,
  IonButton,
  IonIcon,
} from '@ionic/react';
import { chevronBackOutline, chevronForwardOutline } from 'ionicons/icons';

import './index.scss';

const Pagination: React.FC<any> = ({ className, totalPages, initialPage, initPageSize, pageSizeOptions = [5, 10, 15, 20], onPageChange }) => {
  const [pageSize, setPageSize] = useState(initPageSize);
  const [page, setPage] = useState(initialPage);
  const [jumpPage, setJumpPage] = useState('');

  // 计算总页数
  const totalPageCount = Math.ceil(totalPages / pageSize);

  // 同步父组件的页码变化
  useEffect(() => {
    setPage(initialPage);
  }, [initialPage]);

  // 同步父组件的页面大小变化
  useEffect(() => {
    if (initPageSize && initPageSize !== pageSize) {
      setPageSize(initPageSize);
    }
  }, [initPageSize, pageSize]);

  const handlePageClick = (event: { selected: number }) => {
    setPage(event.selected + 1); // 转换为1基索引
    onPageChange(event.selected, pageSize);
  };

  // 处理上一页
  const handlePrevPage = () => {
    if (page > 1) {
      const newPage = page - 1;
      setPage(newPage);
      onPageChange(newPage - 1, pageSize);
    }
  };

  // 处理下一页
  const handleNextPage = () => {
    if (page < totalPageCount) {
      const newPage = page + 1;
      setPage(newPage);
      onPageChange(newPage - 1, pageSize);
    }
  };

  // 处理页面跳转
  const jumpToPage = useCallback((pageNum: number) => {
    if (pageNum && pageNum >= 1 && pageNum <= totalPageCount && pageNum !== page) {
      setPage(pageNum);
      onPageChange(pageNum - 1, pageSize);
    }
  }, [page, totalPageCount, pageSize, onPageChange]);

  // 防抖跳转
  useEffect(() => {
    if (!jumpPage) return;
    
    const pageNum = parseInt(jumpPage);
    if (isNaN(pageNum)) return;

    const timer = setTimeout(() => {
      jumpToPage(pageNum);
      setJumpPage('');
    }, 800); // 800ms 防抖

    return () => clearTimeout(timer);
  }, [jumpPage, jumpToPage]);

  // 按Enter键立即跳转
  const handleKeyPress = (e: any) => {
    if (e.key === 'Enter') {
      const pageNum = parseInt(jumpPage);
      if (pageNum) {
        jumpToPage(pageNum);
        setJumpPage('');
      }
    }
  };

  return (
    <div className={ `pagination-body ${className}` }>
      <IonSelect
        className='pagination-select-field'
        mode='md'
        value={ pageSize }
        label='pageSize'
        interface={ window.innerWidth < 765 ? 'alert' : 'popover' }
        labelPlacement='floating'
        fill='outline'
        onIonChange={ (e) => {
          const newPageSize = e.detail.value;
          setPageSize(newPageSize);
          setPage(1);
          onPageChange(0, newPageSize);
        } }
      >
        { pageSizeOptions.map((item: number, index: number) =>
          <IonSelectOption
            key={ index }
            value={ item }
          >
            { item }
          </IonSelectOption>
        ) }
      </IonSelect>
      
      { totalPageCount > 0 && (
        totalPageCount <= 3 ? (
          // 页面数量少于等于3时显示传统分页
          <ReactPaginate
            key={ `${pageSize}-${totalPages}-${page}` }
            pageCount={ totalPageCount }
            forcePage={ Math.max(0, page - 1) }
            onPageChange={ handlePageClick }
            containerClassName='pagination'
            pageClassName='page-item'
            pageLinkClassName='page-link'
            previousClassName='page-item'
            nextClassName='page-item'
            previousLabel='&laquo;'
            nextLabel='&raquo;'
            activeClassName='active'
          />
        ) : (
          // 页面数量大于3时显示跳转控件
          <div className='pagination-jump-container'>
            <IonButton
              fill='outline'
              size='small'
              disabled={ page <= 1 }
              onClick={ handlePrevPage }
              className='pagination-nav-btn'
            >
              <IonIcon icon={ chevronBackOutline } />
            </IonButton>
            
            <div className='pagination-info'>
              <IonInput
                className='pagination-jump-input'
                type='number'
                value={ jumpPage }
                placeholder={ page.toString() }
                onIonInput={ (e) => setJumpPage(e.detail.value!) }
                onKeyPress={ handleKeyPress }
                min='1'
                max={ totalPageCount.toString() }
              />
            </div>
            
            <IonButton
              fill='outline'
              size='small'
              disabled={ page >= totalPageCount }
              onClick={ handleNextPage }
              className='pagination-nav-btn'
            >
              <IonIcon icon={ chevronForwardOutline } />
            </IonButton>
            <span className='pagination-total'>
                共{ totalPageCount }页
              </span>
          </div>
        )
      )}
    </div>
  );
};

export default Pagination;
