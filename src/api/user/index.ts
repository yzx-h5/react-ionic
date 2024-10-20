import service from '../../utils/axios';
import { UpdateUser } from '@/type/UpdateUser';
import { QueryAllUser } from '@/type/QueryAllUser';

export const update = async (params: UpdateUser) => {
  try {
    const data = await service.post('/user/update', params);
    return data;
  } catch (error) {
    console.error('update user info:', error);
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