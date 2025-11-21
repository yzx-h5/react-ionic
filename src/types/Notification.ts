
export enum NotificationType {
  SYSTEM = 'SYSTEM',
  REVIEW_APPROVED = 'REVIEW_APPROVED',
  REVIEW_REJECTED = 'REVIEW_REJECTED',
  REVIEW_PENDING = 'REVIEW_PENDING',
  NOTIFICATION = 'NOTIFICATION'
}


export enum NotificationStatus {
  UNREAD = 'UNREAD',
  READ = 'READ',
  DELETED = 'DELETED'
}


export enum NotificationPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}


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


export interface QueryNotificationParams {
  type?: NotificationType;
  status?: NotificationStatus;
  priority?: NotificationPriority;
  page: number;
  pageSize: number;
  startDate?: string;
  endDate?: string;
}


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


export interface GetNotificationByIdParams {
  messageId: string;
}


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


export interface UnreadCountResponse {
  statusCode: number;
  message: string;
  data: {
    count: number;
  };
}


export interface MarkAsReadParams {
  messageId: string;
}


export interface BatchMarkAsReadParams {
  messageIds: string[];
}


export interface DeleteNotificationParams {
  messageId: string;
}


export interface BatchDeleteNotificationParams {
  messageIds: string[];
}


export interface GetNotificationByRelatedIdParams {
  relatedId: string;
  relatedType: string;
}


export interface NotificationResponse {
  statusCode: number;
  message: string;
  data?: any;
}

