import { ColumnDef } from '@tanstack/react-table';

/**
 * TanStack 表格组件的属性接口
 */
export interface TanStackTableProps<T> {
  /** 表格数据 */
  data: T[];
  /** 列定义 */
  columns: ColumnDef<T>[];
  /** 是否显示复选框 */
  showCheckbox?: boolean;
  /** 选中的行ID数组 */
  selectedIds?: string[];
  /** 选择变化回调函数 */
  onSelectionChange?: (selectedIds: string[]) => void;
  /** 获取行ID的函数 */
  getRowId?: (row: T, index: number) => string;
  /** 是否启用排序 */
  enableSorting?: boolean;
  /** 是否启用过滤 */
  enableFiltering?: boolean;
  /** 是否启用分页 */
  enablePagination?: boolean;
  /** 每页显示的行数 */
  pageSize?: number;
  /** 排序回调函数 */
  onSort?: (sortBy: string, sortOrder: string) => void;
  /** 初始排序状态 */
  initialSorting?: { id: string; desc: boolean }[];
  /** 自定义表格最大高度 */
  maxHeight?: string;
  /** 启用Excel导出 */
  enableExcelExport?: boolean;
  /** 自定义Excel文件名 */
  excelFileName?: string;
  /** 导出数据回调函数,返回所有数据用于导出 */
  onExport?: () => Promise<T[]>;
}
