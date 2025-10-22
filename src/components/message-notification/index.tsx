import React, { useState, useEffect, useRef } from 'react';
import { get } from 'lodash';
import { useHistory } from 'react-router-dom';
import {
  IonPopover,
  IonList,
  IonItem,
  IonLabel,
  IonBadge,
  IonButton,
  IonIcon,
  IonSpinner,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  useIonToast
} from '@ionic/react';
import {
  checkmarkCircleOutline,
  trashOutline,
  mailOutline,
  mailOpenOutline,
  checkmarkDoneOutline,
  ellipsisVerticalOutline
} from 'ionicons/icons';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import {
  queryMessages,
  markAsRead,
  deleteMessage,
  markAllAsRead
} from '@/api/message';
import { Notification, NotificationType, NotificationStatus, NotificationPriority } from '@/types/Notification';
import './index.scss';

interface MessageNotificationProps {
  unreadCount: number;
  onUpdateUnreadCount: () => void;
}

const MessageNotification: React.FC<MessageNotificationProps> = ({
  unreadCount,
  onUpdateUnreadCount
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const popoverRef = useRef<HTMLIonPopoverElement>(null);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [present] = useIonToast();
  const history = useHistory();

  // 加载消息列表
  const loadMessages = async (pageNum: number = 1, append: boolean = false) => {
    try {
      setLoading(true);
      const res: any = await queryMessages({
        page: pageNum,
        pageSize: 20
      });

      if (get(res, 'statusCode') === 200) {
        const newMessages = get(res, 'data.records', []);
        setMessages(append ? [...messages, ...newMessages] : newMessages);
        setTotal(get(res, 'data.total', 0));
        setHasMore(newMessages.length === 20);
        setPage(pageNum);
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', '加载消息失败'));
    } finally {
      setLoading(false);
    }
  };

  // 打开弹窗时加载消息
  const handlePopoverOpen = (e: any) => {
    popoverRef.current!.event = e;
    setIsOpen(true);
    loadMessages(1, false);
  };

  // 标记单条消息为已读
  const handleMarkAsRead = async (messageId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await startLoading();
      const res: any = await markAsRead({ messageId });
      if (get(res, 'statusCode') === 200) {
        // 更新本地消息状态
        setMessages(messages.map(msg =>
          msg._id === messageId
            ? { ...msg, status: NotificationStatus.READ }
            : msg
        ));
        onUpdateUnreadCount();
        present({
          message: '已标记为已读',
          duration: 1000,
          color: 'success',
          position: 'top'
        });
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', '操作失败'));
    } finally {
      stopLoading();
    }
  };

  // 删除消息
  const handleDelete = async (messageId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await startLoading();
      const res: any = await deleteMessage({ messageId });
      if (get(res, 'statusCode') === 200) {
        // 从列表中移除
        setMessages(messages.filter(msg => msg._id !== messageId));
        setTotal(total - 1);
        onUpdateUnreadCount();
        present({
          message: '删除成功',
          duration: 1000,
          color: 'success',
          position: 'top'
        });
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', '删除失败'));
    } finally {
      stopLoading();
    }
  };

  // 标记所有消息为已读
  const handleMarkAllAsRead = async () => {
    try {
      await startLoading();
      const res: any = await markAllAsRead();
      if (get(res, 'statusCode') === 200) {
        setMessages(messages.map(msg => ({ ...msg, status: NotificationStatus.READ })));
        onUpdateUnreadCount();
        present({
          message: '所有消息已标记为已读',
          duration: 1500,
          color: 'success',
          position: 'top'
        });
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', '操作失败'));
    } finally {
      stopLoading();
    }
  };

  // 加载更多
  const loadMore = async (e: any) => {
    await loadMessages(page + 1, true);
    e.target.complete();
  };

  // 处理消息点击,跳转到相关页面
  const handleMessageClick = async (message: Notification) => {
    // 如果未读,先标记为已读
    if (message.status === NotificationStatus.UNREAD) {
      try {
        await markAsRead({ messageId: message._id });
        setMessages(messages.map(msg =>
          msg._id === message._id
            ? { ...msg, status: NotificationStatus.READ }
            : msg
        ));
        onUpdateUnreadCount();
      } catch (ex) {
        console.error('标记已读失败:', ex);
      }
    }

    // 根据relatedType和relatedId跳转到相应页面
    if (message.relatedType && message.relatedId) {
      setIsOpen(false); // 关闭弹窗
      
      switch (message.relatedType) {
        case 'product':
          // 跳转到产品详情页
          history.push(`/dashboard/product-detail/${message.relatedId}`);
          break;
        case 'file':
          // 跳转到文件管理页
          history.push('/dashboard/file-management');
          break;
        case 'order':
          // 跳转到订单详情页
          history.push(`/dashboard/order-detail/${message.relatedId}`);
          break;
        default:
          // 其他类型暂不处理
          console.log('未处理的消息类型:', message.relatedType);
      }
    }
  };

  // 获取消息类型的中文名称
  const getMessageTypeLabel = (type: NotificationType): string => {
    const typeMap: { [key in NotificationType]: string } = {
      [NotificationType.SYSTEM]: '系统通知',
      [NotificationType.REVIEW_APPROVED]: '审核通过',
      [NotificationType.REVIEW_REJECTED]: '审核拒绝',
      [NotificationType.REVIEW_PENDING]: '待审核',
      [NotificationType.NOTIFICATION]: '通知'
    };
    return typeMap[type] || '通知';
  };

  // 获取优先级颜色
  const getPriorityColor = (priority: NotificationPriority): string => {
    const colorMap: { [key in NotificationPriority]: string } = {
      [NotificationPriority.LOW]: 'medium',
      [NotificationPriority.NORMAL]: 'primary',
      [NotificationPriority.HIGH]: 'warning',
      [NotificationPriority.URGENT]: 'danger'
    };
    return colorMap[priority] || 'primary';
  };

  // 格式化时间
  const formatTime = (dateString?: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    
    // 使用中国时区格式化
    return new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <>
      <div className="message-notification-trigger" onClick={handlePopoverOpen}>
        <IonIcon
          icon={unreadCount > 0 ? mailOutline : mailOpenOutline}
          className={unreadCount > 0 ? 'has-unread' : ''}
        />
        {unreadCount > 0 && (
          <IonBadge className="message-badge" color="danger">
            {unreadCount > 99 ? '99+' : unreadCount}
          </IonBadge>
        )}
      </div>

      <IonPopover
        ref={popoverRef}
        className="message-notification-popover"
        isOpen={isOpen}
        onDidDismiss={() => setIsOpen(false)}
      >
        <div className="message-popover-container">
          {/* 头部 */}
          <div className="message-popover-header">
            <div className="header-title">
              <IonIcon icon={mailOutline} />
              <span>消息通知</span>
              {unreadCount > 0 && <IonBadge color="danger">{unreadCount}</IonBadge>}
              <span className="unread-text">
                {unreadCount > 0 ? `未读消息: ${unreadCount}` : '无未读消息'}
              </span>
            </div>
            {unreadCount > 0 && (
              <IonButton
                fill="clear"
                size="small"
                onClick={handleMarkAllAsRead}
                className="mark-all-btn"
              >
                <IonIcon slot="start" icon={checkmarkDoneOutline} />
                全部已读
              </IonButton>
            )}
          </div>

          {/* 消息列表 */}
          <div className="message-popover-content">
            {loading && messages.length === 0 ? (
              <div className="loading-container">
                <IonSpinner name="crescent" />
                <p>加载中...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="empty-container">
                <IonIcon icon={mailOpenOutline} />
                <p>暂无消息</p>
              </div>
            ) : (
              <IonList className="message-list">
                {messages.map((message) => (
                  <IonItem
                    key={message._id}
                    className={`message-item ${message.status === NotificationStatus.UNREAD ? 'unread' : ''} ${message.relatedType ? 'clickable' : ''}`}
                    lines="full"
                  >
                    <div className="message-content" onClick={() => handleMessageClick(message)}>
                      <div className="message-header">
                        <IonBadge
                          color={getPriorityColor(message.priority)}
                          className="type-badge"
                        >
                          {getMessageTypeLabel(message.type)}
                        </IonBadge>
                        <span className="message-time">
                          {formatTime(message.createdTime)}
                        </span>
                      </div>
                      <div className="message-title">{message.title}</div>
                      <div className="message-text">{message.content}</div>
                      <div className="message-actions">
                        {message.status === NotificationStatus.UNREAD && (
                          <IonButton
                            fill="clear"
                            size="small"
                            onClick={(e) => handleMarkAsRead(message._id, e)}
                            className="action-btn read-btn"
                          >
                            <IonIcon slot="icon-only" icon={checkmarkCircleOutline} />
                          </IonButton>
                        )}
                        <IonButton
                          fill="clear"
                          size="small"
                          color="danger"
                          onClick={(e) => handleDelete(message._id, e)}
                          className="action-btn delete-btn"
                        >
                          <IonIcon slot="icon-only" icon={trashOutline} />
                        </IonButton>
                      </div>
                    </div>
                  </IonItem>
                ))}
              </IonList>
            )}

            {/* 无限滚动 */}
            {hasMore && messages.length > 0 && (
              <IonInfiniteScroll onIonInfinite={loadMore}>
                <IonInfiniteScrollContent loadingText="加载更多..." />
              </IonInfiniteScroll>
            )}
          </div>
        </div>
      </IonPopover>
    </>
  );
};

export default MessageNotification;

