import service from '@/utils/axios';
import config from '@/config';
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

export const extractPdfText = async (file: File) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    // 通过Vite代理上传PDF，避免CORS问题
    const response = await fetch('/pdf-api/uploadPdf', {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`PDF上传失败: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Extract PDF text:', error);
    throw error;
  }
};