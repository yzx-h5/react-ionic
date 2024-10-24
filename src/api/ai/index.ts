import service from '../../utils/axios';

export const create = async (params: any) => {
  try {
    const data = await service.post('/ai/completions', params);
    return data;
  } catch (error) {
    console.error('completions:', error);
    throw error;
  }
};