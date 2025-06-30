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
  IonInput
} from '@ionic/react';
import { 
  chevronUpOutline, 
  chevronDownOutline,
  chevronBackOutline,
  chevronForwardOutline
} from 'ionicons/icons';
import { isEmpty } from 'lodash';

import EmptyState from '@/components/empty-state';
import './index.scss';

/**
 * TanStack 表格组件
 * 
 * 重要提示：为避免排序时无限循环请求，请确保：
 * 1. onSort 回调函数使用 useCallback 包装
 * 2. onSort 函数的依赖项要稳定，避免每次渲染都创建新函数
 * 
 * 全选功能使用说明（重新设计 - 组件自管理）：
 * 1. 设置 showCheckbox=true 启用复选框
 * 2. 组件内部自己管理选择状态，无需传入 selectedIds
 * 3. 通过 onSelectionChange 回调接收选择变化事件
 * 4. 如果数据行没有id字段，请提供 getRowId 函数
 * 
 * 滚动功能说明：
 * 1. 表格支持水平和垂直滚动
 * 2. 默认最大高度为80vh，可通过 maxHeight 属性自定义
 * 3. 分页控件会固定在底部
 * 4. 在小屏幕上会自动适配
 * 
 * 示例用法：
 * const handleSort = useCallback((sortBy: string, sortOrder: string) => {
 *   // 处理排序逻辑
 * }, []);
 * 
 * const handleSelectionChange = useCallback((selectedIds: string[]) => {
 *   console.log('选中的行ID:', selectedIds);
 *   // 处理选择变化
 * }, []);
 * 
 * <TanStackTable 
 *   data={data}
 *   columns={columns}
 *   showCheckbox={true}
 *   onSelectionChange={handleSelectionChange}
 *   getRowId={(row) => row.id}
 * />
 */
interface TanStackTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  showCheckbox?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  getRowId?: (row: T) => string;
  enableSorting?: boolean;
  enableFiltering?: boolean;
  enablePagination?: boolean;
  pageSize?: number;
  onSort?: (sortBy: string, sortOrder: string) => void;
  maxHeight?: string; // 自定义表格最大高度
}

const TanStackTable = <T extends Record<string, any>>({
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
  maxHeight = '80vh'
}: TanStackTableProps<T>) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  
  // 添加防抖引用
  const sortTimeoutRef = useRef<NodeJS.Timeout>();
  const lastSortRef = useRef<string>('');
  const selectionTimeoutRef = useRef<NodeJS.Timeout>();
  const onSelectionChangeRef = useRef(onSelectionChange);
  const lastSelectedIdsRef = useRef<string[]>([]);

  // 更新回调引用
  React.useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange;
  }, [onSelectionChange]);

  // 当外部selectedIds被清空时，清空内部选择状态
  React.useEffect(() => {
    if (showCheckbox && selectedIds !== undefined) {
      // 只有当selectedIds变为空数组，且之前不为空时，才清空内部状态
      if (selectedIds.length === 0 && lastSelectedIdsRef.current.length > 0) {
        setRowSelection({});
      }
      lastSelectedIdsRef.current = selectedIds;
    }
  }, [selectedIds, showCheckbox]);

  // 处理排序改变 - 添加防抖逻辑
  React.useEffect(() => {
    if (onSort && sorting.length > 0) {
      const sortItem = sorting[0];
      const currentSort = `${sortItem.id}-${sortItem.desc ? 'desc' : 'asc'}`;
      
      // 如果排序没有变化，不发起请求
      if (lastSortRef.current === currentSort) {
        return;
      }
      
      // 清除之前的定时器
      if (sortTimeoutRef.current) {
        clearTimeout(sortTimeoutRef.current);
      }
      
      // 添加300ms防抖
      sortTimeoutRef.current = setTimeout(() => {
        lastSortRef.current = currentSort;
        onSort(sortItem.id, sortItem.desc ? 'desc' : 'asc');
      }, 300);
    }
    
    // 清理函数
    return () => {
      if (sortTimeoutRef.current) {
        clearTimeout(sortTimeoutRef.current);
      }
    };
  }, [sorting, onSort]);

  // 如果启用复选框，添加选择列
  const finalColumns = React.useMemo(() => {
    if (!showCheckbox) return columns;

    const selectionColumn: ColumnDef<T> = {
      id: 'select',
      header: ({ table }) => (
        <IonCheckbox
          checked={table.getIsAllRowsSelected()}
          indeterminate={table.getIsSomeRowsSelected()}
          onIonChange={(e) => table.toggleAllRowsSelected(e.detail.checked)}
        />
      ),
      cell: ({ row }) => (
        <IonCheckbox
          checked={row.getIsSelected()}
          onIonChange={(e) => row.toggleSelected(e.detail.checked)}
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
    getRowId: getRowId ? (row, index) => getRowId(row) : undefined,
    initialState: {
      pagination: {
        pageSize,
      },
    },
  });

  // 当选择状态改变时，通知外部
  React.useEffect(() => {
    if (onSelectionChangeRef.current && showCheckbox) {
      // 清除之前的定时器
      if (selectionTimeoutRef.current) {
        clearTimeout(selectionTimeoutRef.current);
      }
      
      // 添加100ms防抖，避免频繁调用
      selectionTimeoutRef.current = setTimeout(() => {
        const selectedKeys = Object.keys(rowSelection).filter(
          key => rowSelection[key]
        );
        
        let selectedRowIds: string[];
        
        if (getRowId) {
          // 如果提供了getRowId，rowSelection的键就是行的ID
          selectedRowIds = selectedKeys;
        } else {
          // 如果没有提供getRowId，rowSelection的键是数组索引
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
    
    // 清理函数
    return () => {
      if (selectionTimeoutRef.current) {
        clearTimeout(selectionTimeoutRef.current);
      }
    };
  }, [rowSelection, showCheckbox, data, getRowId]); // 移除 onSelectionChange 依赖

  return (
    <IonCard className="tanstack-table" style={{ maxHeight }}>
      <IonCardContent className="table-content-container">
        {/* 全局搜索 */}
        {enableFiltering && (
          <div className="table-controls">
            <IonInput
              placeholder="搜索..."
              value={globalFilter}
              onIonInput={(e) => setGlobalFilter(e.detail.value!)}
              className="global-filter"
            />
          </div>
        )}

        {isEmpty(data) ? (
          <EmptyState />
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead className="table-header">
                {table.getHeaderGroups().map(headerGroup => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map(header => (
                      <th
                        key={header.id}
                        className={`header-cell ${
                          header.column.getCanSort() ? 'sortable' : 'non-sortable'
                        }`}
                        style={{
                          width: header.getSize() !== 150 ? header.getSize() : undefined,
                        }}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <div className="header-content">
                          <span className="header-text">
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                          </span>
                          {header.column.getIsSorted() && (
                            <IonIcon
                              icon={
                                header.column.getIsSorted() === 'asc'
                                  ? chevronUpOutline
                                  : chevronDownOutline
                              }
                              className="sort-icon"
                            />
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="table-body">
                {table.getRowModel().rows.map(row => (
                  <tr key={row.id} className="table-row">
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id} className="table-cell">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 分页控件 */}
        {enablePagination && (
          <div className="pagination-controls">
            <div className="pagination-info">
              第 {table.getState().pagination.pageIndex + 1} 页，共{' '}
              {table.getPageCount()} 页 ({table.getFilteredRowModel().rows.length} 条记录)
            </div>
            <div className="pagination-buttons">
              <IonButton
                fill="outline"
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              >
                <IonIcon icon={chevronBackOutline} />
              </IonButton>
              <IonButton
                fill="outline"
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
              >
                <IonIcon icon={chevronForwardOutline} />
              </IonButton>
            </div>
          </div>
        )}
      </IonCardContent>
    </IonCard>
  );
};

export default TanStackTable; 