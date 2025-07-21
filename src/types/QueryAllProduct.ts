export type QueryAllProduct = {
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: string;
  filters: object;
}