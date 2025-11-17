import { RouteTreeNode } from '@/types/RouteTree';
import { AppConfig } from '@/types/AppConfig';
import { UpdateUser } from '@/types/UpdateUser';

// API 配置类型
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

// 用户信息类型
export interface UserInfo extends UpdateUser {
  realName?: string;
  role?: string;
  roles?: string[];
  [key: string]: unknown;
}

// Redux State 类型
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

// Redux Action 类型
export interface ReduxAction<T = unknown> {
  type: string;
  data: T;
}

// API 响应类型
export interface ApiResponse<T = unknown> {
  statusCode: number;
  message?: string;
  data?: T;
  [key: string]: unknown;
}

// 分页响应类型
export interface PaginatedResponse<T> {
  records: T[];
  total?: number;
  page?: number;
  pageSize?: number;
  [key: string]: unknown;
}

// 警告数据类型
export interface WarningData {
  id?: string;
  message?: string;
  [key: string]: unknown;
}

