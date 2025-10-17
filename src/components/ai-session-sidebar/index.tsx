import React, { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import {
  IonItem,
  IonLabel,
  IonList,
  IonButton,
  IonIcon,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSpinner,
  IonToast,
  IonActionSheet
} from '@ionic/react';
import {
  addOutline,
  chatbubbleOutline,
  trashOutline,
  ellipsisVertical
} from 'ionicons/icons';

import { AiSession } from '@/types/AiSession';
import { AiSessionSidebarProps } from '../../types/AiSessionSidebar';
import * as aiSessionAPI from '@/api/ai-session';
import { useAlert } from '@/hooks/useAlert';
import './index.scss';

// 会话列表项组件
const SessionListItem: React.FC<{
  session: AiSession;
  active: boolean;
  onSelect: (s: AiSession) => void;
  onMore: (id: string) => void;
  formatTime: (iso: string) => string;
  truncateText: (t: string, m?: number) => string;
}> = ({ session, active, onSelect, onMore, formatTime, truncateText }) => {
  return (
    <IonItem onClick={() => onSelect(session)} className={active ? 'active-session' : ''}>
      <div className="session-content">
        <div className="session-header">
          <IonLabel className="session-title">
            {truncateText(session.title)}
          </IonLabel>
          <span className="session-time">{formatTime(session.updatedAt)}</span>
        </div>
        {session.lastMessage && (
          <div className="session-preview">{truncateText(session.lastMessage, 60)}</div>
        )}
        <div className="session-info">
          <span className="message-count">{session.messageCount || 0} 条消息</span>
          <IonButton fill="clear" onClick={(e) => { e.stopPropagation(); onMore(session.id); }} title="更多">
            <IonIcon icon={ellipsisVertical} />
          </IonButton>
        </div>
      </div>
    </IonItem>
  );
};

const AiSessionSidebar: React.FC<AiSessionSidebarProps> = ({
  isOpen,
  onClose,
  currentSessionId,
  onSessionSelect,
  onNewSession
}) => {
  const userInfoState = useSelector((state: any) => state.userInfo);
  const { showAlert } = useAlert();

  // 获取用户ID的帮助函数
  const getUserId = useCallback(() => {
    return userInfoState?._id || userInfoState?.username || 'anonymous';
  }, [userInfoState]);

  const [sessions, setSessions] = useState<AiSession[]>([]);
  const [loading, setLoading] = useState(false);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<string>('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // 注意：不再需要初始化 IndexedDB，改用 API

  // 加载会话列表
  const loadSessions = useCallback(async () => {
    const userId = getUserId();
    
    if (!userId || userId === 'anonymous') {
      return;
    }

    setLoading(true);
    try {
      const response = await aiSessionAPI.getSessions({ 
        userId,
        page: 1,
        limit: 100 // 加载最近100个会话
      });
      // 后端返回的数据结构是 { statusCode, message, data: { sessions, total, page, limit } }
      const sessions = response.data.sessions;
      setSessions(sessions);
    } catch (error: any) {
      showAlert(error?.response?.data?.message || '加载会话列表失败');
    } finally {
      setLoading(false);
    }
  }, [getUserId, showAlert]);

  // 当侧边栏打开时加载会话
  useEffect(() => {
    if (isOpen) {
      loadSessions();
    }
  }, [isOpen, loadSessions]);

  // 处理新建会话
  const handleNewSession = useCallback(() => {
    onNewSession();
    onClose();
  }, [onNewSession, onClose]);

  // 处理选择会话
  const handleSelectSession = useCallback((session: AiSession) => {
    onSessionSelect(session);
    onClose();
  }, [onSessionSelect, onClose]);

  // 打开操作菜单
  const handleOpenActions = useCallback((sessionId: string) => {
    setSessionToDelete(sessionId);
    setShowActionSheet(true);
  }, []);

  // 执行删除会话
  const handleDeleteSession = useCallback(async () => {
    if (!sessionToDelete) return;

    try {
      await aiSessionAPI.deleteSession({ sessionId: sessionToDelete });
      setSessions(prev => prev.filter(s => s.id !== sessionToDelete));
      setToastMessage('会话已删除');
      setShowToast(true);
      
      // 如果删除的是当前会话，创建新会话
      if (sessionToDelete === currentSessionId) {
        onNewSession();
      }
    } catch (error: any) {
      showAlert(error?.response?.data?.message || '删除会话失败');
    } finally {
      setSessionToDelete('');
      setShowActionSheet(false);
    }
  }, [sessionToDelete, currentSessionId, onNewSession, showAlert]);

  // 格式化时间显示
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days}天前`;
    } else {
      return date.toLocaleDateString('zh-CN', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  // 截断长文本
  const truncateText = (text: string, maxLength: number = 50) => {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  if (!isOpen) return null;

  return (
    <div className="ai-session-sidebar">
      <div className="sidebar-backdrop" onClick={onClose} />
      <div className="sidebar-content">
          <IonToolbar>
            <IonTitle>AI对话历史</IonTitle>
            <IonButton 
              fill="clear" 
              slot="end" 
              onClick={handleNewSession}
              className="new-session-btn"
            >
              <IonIcon icon={addOutline} />
            </IonButton>
          </IonToolbar>

        <IonContent>
          {loading ? (
            <div className="loading-container">
              <IonSpinner name="crescent" />
              <div className="loading-text">加载中...</div>
            </div>
          ) : sessions.length === 0 ? (
            <div className="empty-state">
              <IonIcon icon={chatbubbleOutline} className="empty-icon" />
              <div className="empty-title">暂无对话记录</div>
              <div className="empty-subtitle">开始新的AI对话吧</div>
              <IonButton 
                fill="outline" 
                onClick={handleNewSession}
                className="start-new-btn"
              >
                开始新对话
              </IonButton>
            </div>
          ) : (
            <IonList className="session-list">
              {sessions.map((session) => (
                <SessionListItem
                  key={session.id}
                  session={session}
                  active={currentSessionId === session.id}
                  onSelect={handleSelectSession}
                  onMore={(id) => handleOpenActions(id)}
                  formatTime={formatTime}
                  truncateText={truncateText}
                />
              ))}
            </IonList>
          )}
        </IonContent>

        {/* 操作菜单 */}
        <IonActionSheet
          isOpen={showActionSheet}
          onDidDismiss={() => setShowActionSheet(false)}
          buttons={[
            {
              text: '删除会话',
              role: 'destructive',
              icon: trashOutline,
              handler: handleDeleteSession
            },
            {
              text: '取消',
              role: 'cancel'
            }
          ]}
        />

        {/* 删除成功提示 */}
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2000}
          position="bottom"
        />
      </div>
    </div>
  );
};

export default AiSessionSidebar;
