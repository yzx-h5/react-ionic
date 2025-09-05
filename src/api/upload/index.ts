import service from '@/utils/axios';
import { DeleteByDocId } from '@/types/DeleteByDocId';
import { QueryTableModel } from '@/types/QueryTableModel';
import { BatchDeleteFileModel } from '@/types/BatchDeleteFileModel';

export const deleteById = async (params: DeleteByDocId) => {
  try {
    const data = await service.delete('/file/delete', { data : params});
    return data;
  } catch (error) {
    console.error('Product delete By id:', error);
    throw error;
  }
};

import type { AxiosProgressEvent } from 'axios';

export const upload = async (params: FormData, onUploadProgress?: (progressEvent: AxiosProgressEvent) => void) => {
  try {
    const data = await service.post('/file/uploadDocument', params, {
      onUploadProgress,
    });
    return data;
  } catch (error) {
    console.error('Upload Document:', error);
    throw error;
  }
};

export const queryFiles = async (params: QueryTableModel) => {
  try {
    const data = await service.post('/file/query', params);
    return data;
  } catch (error) {
    console.error('Query files:', error);
    throw error;
  }
};

export const batchDeleteFiles = async (params: BatchDeleteFileModel) => {
  try {
    const data = await service.delete('/file/batchDelete', { data: params });
    return data;
  } catch (error) {
    console.error('Batch delete files:', error);
    throw error;
  }
};