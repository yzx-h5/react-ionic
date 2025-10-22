import service from '@/utils/axios';
import {
  QueryNotificationParams,
  GetNotificationByIdParams,
  MarkAsReadParams,
  BatchMarkAsReadParams,
  DeleteNotificationParams,
  BatchDeleteNotificationParams,
  GetNotificationByRelatedIdParams,
} from '@/types/Notification';

/**
 * 查询消息列表
 */
export const queryMessages = async (params: QueryNotificationParams) => {
  try {
    const data = await service.post('/message/query', params);
    return data;
  } catch (error) {
    console.error('Query messages:', error);
    throw error;
  }
};

/**
 * 获取消息详情
 */
export const getMessageById = async (params: GetNotificationByIdParams) => {
  try {
    const data = await service.post('/message/getById', params);
    return data;
  } catch (error) {
    console.error('Get message by id:', error);
    throw error;
  }
};

/**
 * 获取消息统计
 */
export const getMessageStats = async () => {
  try {
    const data = await service.post('/message/getStats', {});
    return data;
  } catch (error) {
    console.error('Get message stats:', error);
    throw error;
  }
};

/**
 * 获取未读消息数量
 */
export const getUnreadCount = async () => {
  try {
    const data = await service.post('/message/getUnreadCount', {});
    return data;
  } catch (error) {
    console.error('Get unread count:', error);
    throw error;
  }
};

/**
 * 标记消息为已读
 */
export const markAsRead = async (params: MarkAsReadParams) => {
  try {
    const data = await service.post('/message/markAsRead', params);
    return data;
  } catch (error) {
    console.error('Mark as read:', error);
    throw error;
  }
};

/**
 * 批量标记消息为已读
 */
export const batchMarkAsRead = async (params: BatchMarkAsReadParams) => {
  try {
    const data = await service.post('/message/batchMarkAsRead', params);
    return data;
  } catch (error) {
    console.error('Batch mark as read:', error);
    throw error;
  }
};

/**
 * 标记所有消息为已读
 */
export const markAllAsRead = async () => {
  try {
    const data = await service.post('/message/markAllAsRead', {});
    return data;
  } catch (error) {
    console.error('Mark all as read:', error);
    throw error;
  }
};

/**
 * 删除消息
 */
export const deleteMessage = async (params: DeleteNotificationParams) => {
  try {
    const data = await service.delete('/message/delete', { data: params });
    return data;
  } catch (error) {
    console.error('Delete message:', error);
    throw error;
  }
};

/**
 * 批量删除消息
 */
export const batchDeleteMessages = async (params: BatchDeleteNotificationParams) => {
  try {
    const data = await service.delete('/message/batchDelete', { data: params });
    return data;
  } catch (error) {
    console.error('Batch delete messages:', error);
    throw error;
  }
};

/**
 * 获取关联业务的消息
 */
export const getMessageByRelatedId = async (params: GetNotificationByRelatedIdParams) => {
  try {
    const data = await service.post('/message/getByRelatedId', params);
    return data;
  } catch (error) {
    console.error('Get message by related id:', error);
    throw error;
  }
};
