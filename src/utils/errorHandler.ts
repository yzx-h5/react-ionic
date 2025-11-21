import { get } from 'lodash';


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

