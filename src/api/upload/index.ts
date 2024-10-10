import service from '../../utils/axios';

export const upload = async (params: FormData) => {
  try {
    const data = await service.post('/file/uploadDocument', params);
    return data;
  } catch (error) {
    console.error('Upload Document:', error);
    throw error;
  }
};