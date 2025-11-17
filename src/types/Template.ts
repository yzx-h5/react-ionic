// 模板组件结构
export interface TemplateComponent {
  id: string;
  type: string;
  props: Record<string, unknown>;
  children: TemplateComponent[];
  style: Record<string, unknown>;
  cellId?: string;
}

// 模板数据结构
export interface Template {
  id: string;
  uid: string | {
    _id: string;
    username: string;
    email: string;
    realName: string;
  };
  templateName: string;
  templateData: string; // JSON 字符串
  routeId?: string;
  componentId?: string;
  parentId?: string;
  channel?: string;
  version?: string;
  effectiveDate?: Date;
  expiryDate?: Date;
  status?: string;
  createdTime: Date;
  updateTime: Date;
}

// 创建模板请求参数
export interface CreateTemplateParams {
  templateName: string;
  templateData: string;
  routeId?: string;
  componentId?: string;
  parentId?: string;
  channel?: string;
  version?: string;
  effectiveDate?: Date;
  expiryDate?: Date;
  status?: string;
}

// 更新模板请求参数
export interface UpdateTemplateParams {
  id: string;
  templateName?: string;
  templateData?: string;
  routeId?: string;
  componentId?: string;
  parentId?: string;
  channel?: string;
  version?: string;
  effectiveDate?: Date;
  expiryDate?: Date;
  status?: string;
}

// 获取模板请求参数
export interface GetTemplateParams {
  id: string;
}

// 删除模板请求参数
export interface DeleteTemplateParams {
  id: string;
}

// 批量删除模板请求参数
export interface BatchDeleteTemplateParams {
  ids: string[];
}

// 克隆模板请求参数
export interface CloneTemplateParams {
  id: string;
  templateName?: string;
}

// 查询模板请求参数
export interface QueryTemplateParams {
  templateName?: string;
  routeId?: string;
  componentId?: string;
  parentId?: string;
  channel?: string;
  status?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// 查询所有模板请求参数
export interface FindAllTemplateParams {
  templateName?: string;
  routeId?: string;
  componentId?: string;
  channel?: string;
  status?: string;
}

// 分页查询响应
export interface QueryTemplateResponse {
  total: number;
  page: number;
  pageSize: number;
  records: Template[];
}

// 模板统计响应
export interface TemplateStatsResponse {
  total: number;
  activeCount: number;
  inactiveCount: number;
}

// API 响应格式
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

