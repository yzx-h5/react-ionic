import React, { useState, useCallback, useRef } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  ColumnDef,
  flexRender,
  SortingState,
  ColumnFiltersState
} from '@tanstack/react-table';
import {
  IonCard,
  IonCardContent,
  IonIcon,
  IonCheckbox,
  IonButton,
  IonInput,
  IonSpinner
} from '@ionic/react';
import {
  chevronUpOutline,
  chevronDownOutline,
  chevronBackOutline,
  chevronForwardOutline,
  downloadOutline
} from 'ionicons/icons';
import { isEmpty } from 'lodash';
import ExcelJS from 'exceljs';

import EmptyState from '@/components/empty-state';
import { TanStackTableProps } from '@/types/TanStackTable';
import './index.scss';

const TanStackTable = <T extends Record<string, any>> ({
  data = [],
  columns,
  showCheckbox = false,
  selectedIds = [],
  onSelectionChange,
  getRowId,
  enableSorting = true,
  enableFiltering = false,
  enablePagination = false,
  pageSize = 10,
  onSort,
  initialSorting = [],
  maxHeight = '80vh',
  enableExcelExport = false,
  excelFileName = 'export_data',
  onExport
}: TanStackTableProps<T>) => {
  const [sorting, setSorting] = useState<SortingState>(initialSorting);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [isTableReady, setIsTableReady] = useState(false);

  
  const sortTimeoutRef = useRef<NodeJS.Timeout>();
  const lastSortRef = useRef<string>('');
  const selectionTimeoutRef = useRef<NodeJS.Timeout>();
  const onSelectionChangeRef = useRef(onSelectionChange);
  const lastSelectedIdsRef = useRef<string[]>([]);

  
  React.useEffect(() => {
    
    const timer = setTimeout(() => {
      setIsTableReady(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  
  React.useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange;
  }, [onSelectionChange]);

  
  React.useEffect(() => {
    if (showCheckbox && selectedIds !== undefined) {
      
      if (selectedIds.length === 0 && lastSelectedIdsRef.current.length > 0) {
        setRowSelection({});
      }
      lastSelectedIdsRef.current = selectedIds;
    }
  }, [selectedIds, showCheckbox]);

  
  React.useEffect(() => {
    if (initialSorting && initialSorting.length > 0) {
      setSorting(initialSorting);
    }
  }, [initialSorting]);

  
  React.useEffect(() => {
    if (onSort && sorting.length > 0) {
      const sortItem = sorting[0];
      const currentSort = `${sortItem.id}-${sortItem.desc ? 'desc' : 'asc'}`;

      
      if (lastSortRef.current === currentSort) {
        return;
      }

      
      if (sortTimeoutRef.current) {
        clearTimeout(sortTimeoutRef.current);
      }

      
      sortTimeoutRef.current = setTimeout(() => {
        lastSortRef.current = currentSort;
        onSort(sortItem.id, sortItem.desc ? 'desc' : 'asc');
      }, 300);
    }

    
    return () => {
      if (sortTimeoutRef.current) {
        clearTimeout(sortTimeoutRef.current);
      }
    };
  }, [sorting, onSort]);

  const finalColumns = React.useMemo(() => {
    if (!showCheckbox) return columns;

    const selectionColumn: ColumnDef<T> = {
      id: 'select',
      header: ({ table }) => (
        <IonCheckbox
          aria-label='全选/取消全选'
          checked={ table.getIsAllRowsSelected() }
          indeterminate={ table.getIsSomeRowsSelected() }
          onIonChange={ (e) => table.toggleAllRowsSelected(e.detail.checked) }
        />
      ),
      cell: ({ row }) => (
        <IonCheckbox
          aria-label='选择此行'
          checked={ row.getIsSelected() }
          onIonChange={ (e) => row.toggleSelected(e.detail.checked) }
        />
      ),
      enableSorting: false,
      enableColumnFilter: false,
      size: 60,
    };

    return [selectionColumn, ...columns];
  }, [columns, showCheckbox]);

  const table = useReactTable({
    data,
    columns: finalColumns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      rowSelection,
    },
    enableRowSelection: showCheckbox,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: enableSorting ? getSortedRowModel() : undefined,
    getFilteredRowModel: enableFiltering ? getFilteredRowModel() : undefined,
    getPaginationRowModel: enablePagination ? getPaginationRowModel() : undefined,
    getRowId: getRowId ? (row, index) => getRowId(row, index) : undefined,
    initialState: {
      pagination: {
        pageSize,
      },
    },
  });

  
  React.useEffect(() => {
    if (onSelectionChangeRef.current && showCheckbox) {
      
      if (selectionTimeoutRef.current) {
        clearTimeout(selectionTimeoutRef.current);
      }

      
      selectionTimeoutRef.current = setTimeout(() => {
        const selectedKeys = Object.keys(rowSelection).filter(
          key => rowSelection[key]
        );

        let selectedRowIds: string[];

        if (getRowId) {
          
          selectedRowIds = selectedKeys;
        } else {
          
          selectedRowIds = selectedKeys
            .map(index => {
              const rowIndex = parseInt(index);
              if (rowIndex >= 0 && rowIndex < data.length) {
                const row = data[rowIndex];
                return row.id;
              }
              return null;
            })
            .filter(id => id !== null && id !== undefined);
        }

        if (onSelectionChangeRef.current) {
          onSelectionChangeRef.current(selectedRowIds);
        }
      }, 100);
    }

    
    return () => {
      if (selectionTimeoutRef.current) {
        clearTimeout(selectionTimeoutRef.current);
      }
    };
  }, [rowSelection, showCheckbox, data, getRowId]);

  
  const handleExcelExport = useCallback(async () => {
    let exportSourceData = data;

    
    if (onExport) {
      try {
        exportSourceData = await onExport();
      } catch (error) {
        console.error('导出数据获取失败:', error);
        return;
      }
    }

    if (!exportSourceData || exportSourceData.length === 0) {
      return;
    }

    
    const exportColumns = columns.filter(col => {
      const columnId = (col as any).id || (col as any).accessorKey;
      return columnId !== 'select' && columnId !== 'actions';
    });

    
    const headers = exportColumns.map(col => {
      if (typeof col.header === 'string') {
        return col.header;
      }
      return (col as any).accessorKey || (col as any).id || '列';
    });

    
    const exportData = exportSourceData.map(row => {
      const rowData: any = {};
      exportColumns.forEach((col, index) => {
        const key = (col as any).accessorKey || (col as any).id || `column_${index}`;
        let value = row[key];

        
        if (value === null || value === undefined) {
          value = '';
        } else if (typeof value === 'object') {
          
          value = JSON.stringify(value);
        } else if (typeof value === 'boolean') {
          value = value ? '是' : '否';
        }

        rowData[headers[index]] = value;
      });
      return rowData;
    });

    
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sheet1');

    
    worksheet.addRow(headers);

    
    exportData.forEach(rowObj => {
      const row = headers.map(h => (rowObj as any)[h]);
      worksheet.addRow(row);
    });

    
    worksheet.columns = headers.map(() => ({ width: 15 }));

    
    const fileName = `${excelFileName}_${new Date().toISOString().split('T')[0]}.xlsx`;
    workbook.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }, [data, columns, excelFileName, onExport]);

  return (
    <IonCard className='tanstack-table' style={ { maxHeight } }>
      <IonCardContent className='table-content-container'>
        { }
        { enableFiltering && (
          <div className='table-header-area'>
            { }
            <div className='table-controls'>
              <IonInput
                placeholder='搜索...'
                value={ globalFilter }
                onIonInput={ (e) => setGlobalFilter(e.detail.value!) }
                className='global-filter'
              />
            </div>
          </div>
        ) }

        { !isTableReady ? (
          <div style={ { padding: '20px', textAlign: 'center' } }>
            <IonSpinner name='crescent' />
          </div>
        ) : isEmpty(data) ? (
          <EmptyState />
        ) : (
          <div className='table-wrapper'>
            <table className='table'>
              <thead className='table-header'>
                { table.getHeaderGroups().map((headerGroup) => (
                  <tr key={ headerGroup.id }>
                    { headerGroup.headers.map(header => (
                      <th
                        key={ header.id }
                        className={ `header-cell ${header.column.getCanSort() ? 'sortable' : 'non-sortable'
                          }` }
                        style={ {
                          width: header.getSize() !== 150 ? header.getSize() : undefined,
                        } }
                        onClick={ header.column.getToggleSortingHandler() }
                      >
                        <div className='header-content'>
                          <span className='header-text'>
                            { header.isPlaceholder
                              ? null
                              : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              ) }
                          </span>
                          { header.column.getIsSorted() && (
                            <IonIcon
                              icon={
                                header.column.getIsSorted() === 'asc'
                                  ? chevronUpOutline
                                  : chevronDownOutline
                              }
                              className='sort-icon'
                            />
                          ) }
                        </div>
                      </th>
                    )) }
                    { }
                    { enableExcelExport && !isEmpty(data) && (
                      <th className='header-cell non-sortable export-header export-button-row'>
                        <IonButton
                          fill='clear'
                          size='small'
                          onClick={ handleExcelExport }
                          className='header-export-button'
                        >
                          <IonIcon icon={ downloadOutline } />
                        </IonButton>
                      </th>
                    ) }
                  </tr>
                )) }
              </thead>
              <tbody className='table-body'>
                { table.getRowModel().rows.map(row => (
                  <tr key={ row.id } className='table-row'>
                    { row.getVisibleCells().map(cell => (
                      <td key={ cell.id } className='table-cell'>
                        { flexRender(cell.column.columnDef.cell, cell.getContext()) }
                      </td>
                    )) }
                    { }
                    { enableExcelExport && !isEmpty(data) && (
                      <td className='table-cell export-cell'></td>
                    ) }
                  </tr>
                )) }
              </tbody>
            </table>
          </div>
        ) }

        { }
        { enablePagination && (
          <div className='pagination-controls'>
            <div className='pagination-info'>
              第 { table.getState().pagination.pageIndex + 1 } 页，共{ ' ' }
              { table.getPageCount() } 页 ({ table.getFilteredRowModel().rows.length } 条记录)
            </div>
            <div className='pagination-buttons'>
              <IonButton
                fill='outline'
                disabled={ !table.getCanPreviousPage() }
                onClick={ () => table.previousPage() }
              >
                <IonIcon icon={ chevronBackOutline } />
              </IonButton>
              <IonButton
                fill='outline'
                disabled={ !table.getCanNextPage() }
                onClick={ () => table.nextPage() }
              >
                <IonIcon icon={ chevronForwardOutline } />
              </IonButton>
            </div>
          </div>
        ) }
      </IonCardContent>
    </IonCard>
  );
};

export default TanStackTable; 