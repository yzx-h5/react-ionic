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
  IonIcon
} from '@ionic/react';
import { chevronUpOutline, chevronDownOutline } from 'ionicons/icons';

import EmptyState from '@/components/empty-state';
import './index.scss';

const PaginatedSortableTable: React.FC<any> = ({ data = [], onSort, renderHeader, renderRow }) => {
  const [sortDirection, setSortDirection] = useState<string>('asc');
  const [sortColumn, setSortColumn] = useState<string | null>(null);

  const handleSort = (columnId: string) => {
    let direction = 'asc';
    if (sortColumn === columnId && sortDirection === 'asc') {
      direction = 'desc';
    }
    setSortDirection(direction);
    setSortColumn(columnId);
    onSort(columnId, direction);
  };


  return (
    <IonCard className='master-table'>
      <IonCardHeader>
        <IonGrid>
          <IonList className='table-header-list'>
            <IonItem>
              { renderHeader.map((header: any, index: number) => (
                <IonLabel
                  key={ index }
                  onClick={ () => handleSort(header.id) }
                  className='sortable-column'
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
      <IonCardContent className='table-header-content'>
        { isEmpty(data) ? <EmptyState></EmptyState> :
          <IonList>
            { data.map((row: any, index: number) => (
              <IonItem key={ index } className='table-row'>
                { renderRow(row) }
              </IonItem>
            )) }
          </IonList>
        }
      </IonCardContent>
    </IonCard>
  );
};

export default PaginatedSortableTable;
