import { ColumnDef } from '@tanstack/react-table';


export interface TanStackTableProps<T> {
  
  data: T[];
  
  columns: ColumnDef<T>[];
  
  showCheckbox?: boolean;
  
  selectedIds?: string[];
  
  onSelectionChange?: (selectedIds: string[]) => void;
  
  getRowId?: (row: T, index: number) => string;
  
  enableSorting?: boolean;
  
  enableFiltering?: boolean;
  
  enablePagination?: boolean;
  
  pageSize?: number;
  
  onSort?: (sortBy: string, sortOrder: string) => void;
  
  initialSorting?: { id: string; desc: boolean }[];
  
  maxHeight?: string;
  
  enableExcelExport?: boolean;
  
  excelFileName?: string;
  
  onExport?: () => Promise<T[]>;
}
