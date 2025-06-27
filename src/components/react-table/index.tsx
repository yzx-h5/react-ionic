import { isEmpty } from 'lodash';
import React, { useState } from 'react';
import {
  IonLabel,
  IonGrid,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonList,
  IonItem,
  IonIcon,
  IonCheckbox
} from '@ionic/react';
import { chevronUpOutline, chevronDownOutline } from 'ionicons/icons';

import EmptyState from '@/components/empty-state';
import './index.scss';

const PaginatedSortableTable: React.FC<any> = ({
  data = [],
  onSort,
  renderHeader,
  renderRow,
  // 复选框相关props
  showCheckbox = false,
  selectedIds = [],
  onSelectionChange,
  getRowId
}) => {
  const [sortDirection, setSortDirection] = useState<string>('asc');
  const [sortColumn, setSortColumn] = useState<string | null>(null);

  const handleSort = (columnId: string, isSort: boolean = true) => {
    // 如果列不可排序，直接返回
    if (isSort === false) {
      return;
    }

    let direction = 'asc';
    if (sortColumn === columnId && sortDirection === 'asc') {
      direction = 'desc';
    }
    setSortDirection(direction);
    setSortColumn(columnId);
    onSort(columnId, direction);
  };

  // 复选框相关逻辑
  const isAllSelected = showCheckbox && data.length > 0 && selectedIds.length === data.length;
  const isIndeterminate = showCheckbox && selectedIds.length > 0 && selectedIds.length < data.length;

  const handleSelectAll = (checked: boolean) => {
    if (!onSelectionChange) return;

    if (checked) {
      const allIds = data.map((row: any) => getRowId ? getRowId(row) : row.id);
      onSelectionChange(allIds);
    } else {
      onSelectionChange([]);
    }
  };

  const handleRowSelect = (rowId: string, checked: boolean) => {
    if (!onSelectionChange) return;

    if (checked) {
      onSelectionChange([...selectedIds, rowId]);
    } else {
      onSelectionChange(selectedIds.filter((id: any) => id !== rowId));
    }
  };


  return (
    <IonCard className='master-table'>
      <div className="table-container">
        <IonCardHeader className="table-header-container">
          <IonGrid>
            <IonList className='table-header-list'>
              <IonItem>
                { showCheckbox && (
                  <IonLabel
                    className='non-sortable-column'
                    style={ { maxWidth: '50px', minWidth: '50px', textAlign: 'center' } }
                  >
                    <IonCheckbox
                      checked={ isAllSelected }
                      indeterminate={ isIndeterminate }
                      onIonChange={ (e) => handleSelectAll(e.detail.checked) }
                    />
                  </IonLabel>
                ) }
                { renderHeader.map((header: any, index: number) => (
                  <IonLabel
                    key={ index }
                    onClick={ () => handleSort(header.id, header.isSort) }
                    className={ header.isSort !== false ? 'sortable-column' : 'non-sortable-column' }
                    style={ { maxWidth: `${header.width ? header.width + 'px' : 'auto'}`, minWidth: `${header.width ? header.width + 'px' : '200px'}` } }
                  >
                    <span>{ header.label }</span>
                    { sortColumn === header.id && header.isSort !== false
                      ? sortDirection === 'asc'
                        ? <IonIcon slot='icon-only' ios={ chevronUpOutline } md={ chevronUpOutline }></IonIcon>
                        : <IonIcon slot='icon-only' ios={ chevronDownOutline } md={ chevronDownOutline }></IonIcon>
                      : '' }
                  </IonLabel>
                )) }
              </IonItem>
            </IonList>
          </IonGrid>
        </IonCardHeader>
        <IonCardContent className='table-header-content table-content-container'>
          { isEmpty(data) ? <EmptyState></EmptyState> :
            <IonList>
              { data.map((row: any, index: number) => {
                const rowId = getRowId ? getRowId(row) : row.id;
                return (
                  <IonItem key={ index } className='table-row'>
                    { showCheckbox && (
                      <IonLabel style={ { maxWidth: '50px', minWidth: '50px', textAlign: 'center' } }>
                        <IonCheckbox
                          checked={ selectedIds.includes(rowId) }
                          onIonChange={ (e) => handleRowSelect(rowId, e.detail.checked) }
                        />
                      </IonLabel>
                    ) }
                    { renderRow(row) }
                  </IonItem>
                );
              }) }
            </IonList>
          }
        </IonCardContent>
      </div>
    </IonCard>
  );
};

export default PaginatedSortableTable;
