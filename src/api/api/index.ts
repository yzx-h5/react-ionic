import service from '../../utils/axios';

// 创建 API 配置
export const createApi = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/apis/create', data);
    return result;
  } catch (error) {
    console.error('create api:', error);
    throw error;
  }
};

// 分页查询 API 配置
export const queryApi = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/apis/query', data);
    return result;
  } catch (error) {
    console.error('query api:', error);
    throw error;
  }
};

// 根据 ID 查询 API 配置
export const getApiById = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/apis/getById', data);
    return result;
  } catch (error) {
    console.error('get api by id:', error);
    throw error;
  }
};

// 更新 API 配置
export const updateApi = async (data: any): Promise<any> => {
  try {
    const result = await service.put('/apis/update', data);
    return result;
  } catch (error) {
    console.error('update api:', error);
    throw error;
  }
};

// 删除 API 配置
export const deleteApi = async (data: any): Promise<any> => {
  try {
    const result = await service.delete('/apis/delete', { data });
    return result;
  } catch (error) {
    console.error('delete api:', error);
    throw error;
  }
};

// 批量删除 API 配置
export const batchDeleteApi = async (data: any): Promise<any> => {
  try {
    const result = await service.delete('/apis/batchDelete', { data });
    return result;
  } catch (error) {
    console.error('batch delete api:', error);
    throw error;
  }
};

// 获取所有 API 配置（管理员）
export const findAllApi = async (): Promise<any> => {
  try {
    const result = await service.get('/apis/findAll');
    return result;
  } catch (error) {
    console.error('find all api:', error);
    throw error;
  }
};

// 批量创建权限配置（管理员）
export const seedActions = async (): Promise<any> => {
  try {
    const result = await service.post('/apis/seed/actions');
    return result;
  } catch (error) {
    console.error('seed actions:', error);
    throw error;
  }
};

// 批量创建系统权限配置（管理员）
export const seedSystemActions = async (): Promise<any> => {
  try {
    const result = await service.post('/apis/seed/actions/system');
    return result;
  } catch (error) {
    console.error('seed system actions:', error);
    throw error;
  }
}; 