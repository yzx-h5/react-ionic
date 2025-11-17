import { get } from 'lodash';

/**
 * 从错误对象中提取错误消息
 * @param error 错误对象
 * @returns 错误消息字符串
 */
export function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object') {
    if ('response' in error) {
      return get(error, 'response.data.message', String(error));
    }
    if ('message' in error && typeof error.message === 'string') {
      return error.message;
    }
  }
  return String(error);
}

