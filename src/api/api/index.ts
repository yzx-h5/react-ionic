import service from '../../utils/axios';


export const createApi = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/apis/create', data);
    return result;
  } catch (error) {
    console.error('create api:', error);
    throw error;
  }
};


export const queryApi = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/apis/query', data);
    return result;
  } catch (error) {
    console.error('query api:', error);
    throw error;
  }
};


export const getApiById = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/apis/getById', data);
    return result;
  } catch (error) {
    console.error('get api by id:', error);
    throw error;
  }
};


export const updateApi = async (data: any): Promise<any> => {
  try {
    const result = await service.put('/apis/update', data);
    return result;
  } catch (error) {
    console.error('update api:', error);
    throw error;
  }
};


export const deleteApi = async (data: any): Promise<any> => {
  try {
    const result = await service.delete('/apis/delete', { data });
    return result;
  } catch (error) {
    console.error('delete api:', error);
    throw error;
  }
};


export const batchDeleteApi = async (data: any): Promise<any> => {
  try {
    const result = await service.delete('/apis/batchDelete', { data });
    return result;
  } catch (error) {
    console.error('batch delete api:', error);
    throw error;
  }
};


export const findAllApi = async (): Promise<any> => {
  try {
    const result = await service.get('/apis/findAll');
    return result;
  } catch (error) {
    console.error('find all api:', error);
    throw error;
  }
};


export const seedActions = async (): Promise<any> => {
  try {
    const result = await service.post('/apis/seed/actions');
    return result;
  } catch (error) {
    console.error('seed actions:', error);
    throw error;
  }
};


export const seedSystemActions = async (): Promise<any> => {
  try {
    const result = await service.post('/apis/seed/actions/system');
    return result;
  } catch (error) {
    console.error('seed system actions:', error);
    throw error;
  }
}; 