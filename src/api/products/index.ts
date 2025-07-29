import service from '@/utils/axios';
import { Collect } from '@/types/Collect';
import { DeleteById } from '@/types/DeleteById';
import { GetById } from '@/types/GetById';
import { QueryAllProduct } from '@/types/QueryAllProduct';
import { UpdateProduct } from '@/types/UpdateProduct';
import { UpdateProductStatus } from '@/types/UpdateProductStatus';

export const create = async (params: UpdateProduct) => {
  try {
    const data = await service.post('/product/create', params);
    return data;
  } catch (error) {
    console.error('Product create:', error);
    throw error;
  }
};

export const collect = async (params: Collect) => {
  try {
    const data = await service.post('/product/collect', params);
    return data;
  } catch (error) {
    console.error('Product collect:', error);
    throw error;
  }
};

export const cancelCollect = async (params: Collect) => {
  try {
    const data = await service.post('/product/cancelCollect', params);
    return data;
  } catch (error) {
    console.error('Product cancel collect:', error);
    throw error;
  }
};

export const query = async (params: QueryAllProduct) => {
  try {
    const data = await service.post('/product/query', params);
    return data;
  } catch (error) {
    console.error('Product query:', error);
    throw error;
  }
};

export const queryMyProducts = async (params: QueryAllProduct) => {
  try {
    const data = await service.post('/product/queryMyProducts', params);
    return data;
  } catch (error) {
    console.error('Product query my products:', error);
    throw error;
  }
};

export const queryCollected = async (params: QueryAllProduct) => {
  try {
    const data = await service.post('/product/queryCollected', params);
    return data;
  } catch (error) {
    console.error('Product query collected query:', error);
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

export const deleteById = async (params: DeleteById) => {
  try {
    const data = await service.delete('/product/delete', { data : params});
    return data;
  } catch (error) {
    console.error('Product delete By id:', error);
    throw error;
  }
};

export const update = async (params: UpdateProduct) => {
  try {
    const data = await service.post('/product/update', params);
    return data;
  } catch (error) {
    console.error('Product update:', error);
    throw error;
  }
};

export const adminQuery = async (params: QueryAllProduct) => {
  try {
    const data = await service.post('/product/admin/queryAll', params);
    return data;
  } catch (error) {
    console.error('Product admin query:', error);
    throw error;
  }
};

export const updateStatus = async (params: UpdateProductStatus) => {
  try {
    const data = await service.post('/product/admin/updateStatus', params);
    return data;
  } catch (error) {
    console.error('update status:', error);
    throw error;
  }
};