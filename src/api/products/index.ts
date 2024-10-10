import service from '../../utils/axios';
import { QueryAllProduct } from '@/type/QueryAllProduct';
import { GetById } from '@/type/GetById';

export const query = async (params: QueryAllProduct) => {
  try {
    const data = await service.post('/product/query', params);
    return data;
  } catch (error) {
    console.error('Product query:', error);
    throw error;
  }
};

export const getById = async (params: GetById) => {
  try {
    const data = await service.post('/product/getById', params);
    return data;
  } catch (error) {
    console.error('Product get By id:', error);
    throw error;
  }
};