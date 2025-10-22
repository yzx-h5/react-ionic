// 通知消息类型枚举
export enum NotificationType {
  SYSTEM = 'SYSTEM',
  REVIEW_APPROVED = 'REVIEW_APPROVED',
  REVIEW_REJECTED = 'REVIEW_REJECTED',
  REVIEW_PENDING = 'REVIEW_PENDING',
  NOTIFICATION = 'NOTIFICATION'
}

// 通知消息状态枚举
export enum NotificationStatus {
  UNREAD = 'UNREAD',
  READ = 'READ',
  DELETED = 'DELETED'
}

// 通知消息优先级枚举
export enum NotificationPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

// 通知消息实体
export interface Notification {
  _id: string;
  uid?: string;
  type: NotificationType;
  status: NotificationStatus;
  priority: NotificationPriority;
  title: string;
  content: string;
  relatedId?: string;
  relatedType?: string;
  metadata?: any;
  createdTime?: string;
  updateTime?: string;
  readAt?: string;
}

// 查询通知消息列表参数
export interface QueryNotificationParams {
  type?: NotificationType;
  status?: NotificationStatus;
  priority?: NotificationPriority;
  page: number;
  pageSize: number;
  startDate?: string;
  endDate?: string;
}

// 查询通知消息列表响应
export interface QueryNotificationResponse {
  statusCode: number;
  message: string;
  data: {
    records: Notification[];
    total: number;
    page: number;
    pageSize: number;
  };
}

// 获取通知消息详情参数
export interface GetNotificationByIdParams {
  messageId: string;
}

// 获取通知消息统计响应
export interface NotificationStatsResponse {
  statusCode: number;
  message: string;
  data: {
    unreadCount: number;
    totalCount: number;
    byType: {
      [key in NotificationType]?: number;
    };
    byPriority: {
      [key in NotificationPriority]?: number;
    };
  };
}

// 获取未读通知消息数量响应
export interface UnreadCountResponse {
  statusCode: number;
  message: string;
  data: {
    count: number;
  };
}

// 标记通知消息为已读参数
export interface MarkAsReadParams {
  messageId: string;
}

// 批量标记通知消息为已读参数
export interface BatchMarkAsReadParams {
  messageIds: string[];
}

// 删除通知消息参数
export interface DeleteNotificationParams {
  messageId: string;
}

// 批量删除通知消息参数
export interface BatchDeleteNotificationParams {
  messageIds: string[];
}

// 根据关联ID获取通知消息参数
export interface GetNotificationByRelatedIdParams {
  relatedId: string;
  relatedType: string;
}

// 通用响应
export interface NotificationResponse {
  statusCode: number;
  message: string;
  data?: any;
}

