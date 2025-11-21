
export interface TemplateComponent {
  id: string;
  type: string;
  props: Record<string, unknown>;
  children: TemplateComponent[];
  style: Record<string, unknown>;
  cellId?: string;
}


export interface Template {
  id: string;
  uid: string | {
    _id: string;
    username: string;
    email: string;
    realName: string;
  };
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
  createdTime: Date;
  updateTime: Date;
}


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


export interface GetTemplateParams {
  id: string;
}


export interface DeleteTemplateParams {
  id: string;
}


export interface BatchDeleteTemplateParams {
  ids: string[];
}


export interface CloneTemplateParams {
  id: string;
  templateName?: string;
}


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


export interface FindAllTemplateParams {
  templateName?: string;
  routeId?: string;
  componentId?: string;
  channel?: string;
  status?: string;
}


export interface QueryTemplateResponse {
  total: number;
  page: number;
  pageSize: number;
  records: Template[];
}


export interface TemplateStatsResponse {
  total: number;
  activeCount: number;
  inactiveCount: number;
}


export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

