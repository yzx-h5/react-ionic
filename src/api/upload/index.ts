import service from '@/utils/axios';
import { DeleteByDocId } from '@/type/DeleteByDocId';

export const deleteById = async (params: DeleteByDocId) => {
  try {
    const data = await service.delete('/file/delete', { data : params});
    return data;
  } catch (error) {
    console.error('Product delete By id:', error);
    throw error;
  }
};

export const upload = async (params: FormData) => {
  try {
    const data = await service.post('/file/uploadDocument', params);
    return data;
  } catch (error) {
    console.error('Upload Document:', error);
    throw error;
  }
};