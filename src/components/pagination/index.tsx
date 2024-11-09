import React, { useState } from 'react';
import ReactPaginate from 'react-paginate';
import {
  IonSelect,
  IonSelectOption,
} from '@ionic/react';

import './index.scss';

const Pagination: React.FC<any> = ({ totalPages, initialPage, initPageSize, pageSizeOptions = [5, 10, 15, 20], onPageChange }) => {
  const [pageSize, setPageSize] = useState(initPageSize);
  const [page, setPage] = useState(initialPage);

  const handlePageClick = (event: { selected: number }) => {
    setPage(event.selected);
    onPageChange(event.selected, pageSize);
  };

  return (
    <div className='pagination-body'>
      <IonSelect
        className='page-size-select-field'
        mode='md'
        value={ pageSize }
        label='pageSize'
        interface='popover'
        labelPlacement='floating'
        fill='outline'
        onIonChange={ (e) => {
          setPageSize(e.detail.value);
          setPage(1);
          onPageChange(0, e.detail.value);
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
      { Math.ceil(totalPages / pageSize) > 0 && <ReactPaginate
        key={ pageSize }
        pageCount={ Math.ceil(totalPages / pageSize) }
        initialPage={ page - 1 }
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
      }
    </div>
  );
};

export default Pagination;
