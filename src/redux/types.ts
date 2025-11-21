import { RouteTreeNode } from '@/types/RouteTree';
import { AppConfig } from '@/types/AppConfig';
import { UpdateUser } from '@/types/UpdateUser';


export interface ApiConfig {
  _id?: string;
  id?: string;
  name: string;
  url: string;
  method?: string;
  description?: string;
  status?: string;
  [key: string]: unknown;
}


export interface UserInfo extends UpdateUser {
  realName?: string;
  role?: string;
  roles?: string[];
  [key: string]: unknown;
}


export interface RootState {
  token: string;
  userInfo: UserInfo;
  theme: 'light' | 'dark';
  refresh: boolean;
  pageSize: number;
  apiConfigs: ApiConfig[];
  routes: RouteTreeNode[];
  language: string;
  mapStyle: string;
  config?: AppConfig;
}


export interface ReduxAction<T = unknown> {
  type: string;
  data: T;
}


export interface ApiResponse<T = unknown> {
  statusCode: number;
  message?: string;
  data?: T;
  [key: string]: unknown;
}


export interface PaginatedResponse<T> {
  records: T[];
  total?: number;
  page?: number;
  pageSize?: number;
  [key: string]: unknown;
}


export interface WarningData {
  id?: string;
  message?: string;
  [key: string]: unknown;
}

