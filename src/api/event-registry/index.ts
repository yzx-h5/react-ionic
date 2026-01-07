import service from '@/utils/axios';
import { EventRegistryConfig, EventRegistryConfigResponse } from '@/types/EventRegistryConfig';
import { QueryArticlesParams, QueryArticlesResponse } from '@/types/EventRegistryArticle';
import { SyncArticlesResponse } from '@/types/EventRegistrySync';

/**
 * 获取事件注册配置
 */
export const getEventRegistryConfig = async (): Promise<EventRegistryConfigResponse> => {
  try {
    const result = await service.get<EventRegistryConfigResponse>('/event-registry/config');
    return result as unknown as EventRegistryConfigResponse;
  } catch (error) {
    console.error('Get event registry config failed:', error);
    throw error;
  }
};

/**
 * 更新事件注册配置
 */
export const updateEventRegistryConfig = async (data: Partial<EventRegistryConfig>): Promise<EventRegistryConfigResponse> => {
  try {
    const result = await service.put<EventRegistryConfigResponse>('/event-registry/config', data);
    return result as unknown as EventRegistryConfigResponse;
  } catch (error) {
    console.error('Update event registry config failed:', error);
    throw error;
  }
};

/**
 * 立即同步事件注册文章
 */
export const syncEventRegistryArticles = async (): Promise<SyncArticlesResponse> => {
  try {
    const result = await service.post<SyncArticlesResponse>('/event-registry/articles/sync');
    return result as unknown as SyncArticlesResponse;
  } catch (error) {
    console.error('Sync event registry articles failed:', error);
    throw error;
  }
};

/**
 * 查询事件注册文章
 */
export const queryArticles = async (params: QueryArticlesParams): Promise<QueryArticlesResponse> => {
  try {
    const result = await service.post<QueryArticlesResponse>('/event-registry/articles/query', params);
    return result as unknown as QueryArticlesResponse;
  } catch (error) {
    console.error('Query event registry articles failed:', error);
    throw error;
  }
};

