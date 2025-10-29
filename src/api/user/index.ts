import service from '../../utils/axios';
import { AddCompetence } from '@/types/AddCompetence';
import { DeleteCompetence } from '@/types/DeleteCompetence';
import { QueryAllUser } from '@/types/QueryAllUser';
import { UpdateUser } from '@/types/UpdateUser';

export const addCompetence = async <T>(params: AddCompetence): Promise<any> => {
  try {
    const data = await service.post<T>('/user/addCompetence', params);
    return data;
  } catch (error) {
    console.error('update query:', error);
    throw error;
  }
};

export const deleteCompetence = async (params: DeleteCompetence) => {
  try {
    const data = await service.post('/user/deleteCompetence', params);
    return data;
  } catch (error) {
    console.error('update query:', error);
    throw error;
  }
};

// 给用户分配角色
export const assignUserRoles = async (params: { userId: string; roleIds: string[] }): Promise<any> => {
  try {
    const data = await service.post('/user/assignRoles', params);
    return data;
  } catch (error) {
    console.error('assign user roles:', error);
    throw error;
  }
};

// 删除用户角色
export const removeUserRoles = async (params: { userId: string; roleIds: string[] }): Promise<any> => {
  try {
    const data = await service.post('/user/removeRoles', params);
    return data;
  } catch (error) {
    console.error('remove user roles:', error);
    throw error;
  }
};

// 更新用户角色（替换现有角色）
export const updateUserRoles = async (params: { userId: string; roleIds: string[] }): Promise<any> => {
  try {
    const data = await service.post('/user/updateRoles', params);
    return data;
  } catch (error) {
    console.error('update user roles:', error);
    throw error;
  }
};

export const update = async (params: UpdateUser) => {
  try {
    const data = await service.post('/user/update', params);
    return data;
  } catch (error) {
    console.error('update user info:', error);
    throw error;
  }
};

// 验证邮箱并更新用户信息
export const updateWithEmailVerification = async (params: any) => {
  try {
    const data = await service.post('/user/updateEmail', params);
    return data;
  } catch (error) {
    console.error('update user email with verification:', error);
    throw error;
  }
};

export const query = async (params: QueryAllUser) => {
  try {
    const data = await service.post('/user/query', params);
    return data;
  } catch (error) {
    console.error('update query:', error);
    throw error;
  }
};

// 获取统计数据
export const getStats = async (): Promise<any> => {
  try {
    const data = await service.get('/auth/stats');
    return data;
  } catch (error) {
    console.error('get stats:', error);
    throw error;
  }
};
