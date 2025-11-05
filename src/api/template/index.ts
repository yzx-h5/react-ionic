import service from '../../utils/axios';
import {
  CreateTemplateParams,
  UpdateTemplateParams,
  GetTemplateParams,
  DeleteTemplateParams,
  BatchDeleteTemplateParams,
  CloneTemplateParams,
  QueryTemplateParams,
  FindAllTemplateParams,
} from '@/types/Template';

/**
 * 创建模板
 */
export const createTemplate = async (params: CreateTemplateParams): Promise<any> => {
  try {
    const data = await service.post('/template/create', params);
    return data;
  } catch (error) {
    console.error('create template:', error);
    throw error;
  }
};

/**
 * 获取模板详情
 */
export const getTemplate = async (params: GetTemplateParams): Promise<any> => {
  try {
    const data = await service.post('/template/get', params);
    return data;
  } catch (error) {
    console.error('get template:', error);
    throw error;
  }
};

/**
 * 更新模板
 */
export const updateTemplate = async (params: UpdateTemplateParams): Promise<any> => {
  try {
    const data = await service.post('/template/update', params);
    return data;
  } catch (error) {
    console.error('update template:', error);
    throw error;
  }
};

/**
 * 删除模板
 */
export const deleteTemplate = async (params: DeleteTemplateParams): Promise<any> => {
  try {
    const data = await service.post('/template/delete', params);
    return data;
  } catch (error) {
    console.error('delete template:', error);
    throw error;
  }
};

/**
 * 批量删除模板
 */
export const batchDeleteTemplate = async (params: BatchDeleteTemplateParams): Promise<any> => {
  try {
    const data = await service.post('/template/batchDelete', params);
    return data;
  } catch (error) {
    console.error('batch delete template:', error);
    throw error;
  }
};

/**
 * 克隆模板
 */
export const cloneTemplate = async (params: CloneTemplateParams): Promise<any> => {
  try {
    const data = await service.post('/template/clone', params);
    return data;
  } catch (error) {
    console.error('clone template:', error);
    throw error;
  }
};

/**
 * 分页查询模板列表
 */
export const queryTemplate = async (params: QueryTemplateParams): Promise<any> => {
  try {
    const data = await service.post('/template/query', params);
    return data;
  } catch (error) {
    console.error('query template:', error);
    throw error;
  }
};

/**
 * 查询所有模板（不分页）
 */
export const findAllTemplate = async (params: FindAllTemplateParams): Promise<any> => {
  try {
    const data = await service.post('/template/findAll', params);
    return data;
  } catch (error) {
    console.error('find all template:', error);
    throw error;
  }
};

/**
 * 获取模板统计
 */
export const getTemplateStats = async (): Promise<any> => {
  try {
    const data = await service.post('/template/stats', {});
    return data;
  } catch (error) {
    console.error('get template stats:', error);
    throw error;
  }
};

