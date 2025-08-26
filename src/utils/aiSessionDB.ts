import { AiSession, AiSessionMessage } from '@/types/AiSession';

class AiSessionDB {
  private dbName = 'AiSessionDB';
  private version = 1;
  private sessionStoreName = 'sessions';
  private messageStoreName = 'messages';
  private db: IDBDatabase | null = null;

  // 初始化数据库
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => {
        console.error('AI会话数据库打开失败:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('AI会话数据库初始化成功');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // 创建会话存储
        if (!db.objectStoreNames.contains(this.sessionStoreName)) {
          const sessionStore = db.createObjectStore(this.sessionStoreName, { keyPath: 'id' });
          
          // 创建索引
          sessionStore.createIndex('userId', 'userId', { unique: false });
          sessionStore.createIndex('createdAt', 'createdAt', { unique: false });
          sessionStore.createIndex('updatedAt', 'updatedAt', { unique: false });
          
          console.log('会话存储创建成功');
        }

        // 创建消息存储
        if (!db.objectStoreNames.contains(this.messageStoreName)) {
          const messageStore = db.createObjectStore(this.messageStoreName, { keyPath: 'id' });
          
          // 创建索引
          messageStore.createIndex('sessionId', 'sessionId', { unique: false });
          messageStore.createIndex('createdAt', 'createdAt', { unique: false });
          messageStore.createIndex('role', 'role', { unique: false });
          
          console.log('消息存储创建成功');
        }
      };
    });
  }

  // 生成UUID
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // 创建新会话
  async createSession(title: string, userId: string): Promise<AiSession> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const now = new Date().toISOString();
      const session: AiSession = {
        id: this.generateId(),
        title,
        userId,
        createdAt: now,
        updatedAt: now,
        messageCount: 0
      };

      const transaction = this.db.transaction([this.sessionStoreName], 'readwrite');
      const store = transaction.objectStore(this.sessionStoreName);
      const request = store.add(session);

      request.onsuccess = () => {
        console.log('会话创建成功:', session.title);
        resolve(session);
      };

      request.onerror = () => {
        console.error('会话创建失败:', request.error);
        reject(request.error);
      };
    });
  }

  // 获取用户所有会话
  async getUserSessions(userId: string): Promise<AiSession[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const transaction = this.db.transaction([this.sessionStoreName], 'readonly');
      const store = transaction.objectStore(this.sessionStoreName);
      const index = store.index('userId');
      const request = index.getAll(userId);

      request.onsuccess = () => {
        // 按更新时间倒序排列
        const sessions = request.result.sort((a, b) => 
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        console.log('获取用户会话成功，共', sessions.length, '个会话');
        resolve(sessions);
      };

      request.onerror = () => {
        console.error('获取用户会话失败:', request.error);
        reject(request.error);
      };
    });
  }

  // 获取会话详情
  async getSession(sessionId: string): Promise<AiSession | null> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const transaction = this.db.transaction([this.sessionStoreName], 'readonly');
      const store = transaction.objectStore(this.sessionStoreName);
      const request = store.get(sessionId);

      request.onsuccess = () => {
        resolve(request.result || null);
      };

      request.onerror = () => {
        console.error('获取会话详情失败:', request.error);
        reject(request.error);
      };
    });
  }

  // 更新会话
  async updateSession(sessionId: string, updates: Partial<Pick<AiSession, 'title' | 'lastMessage'>>): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const transaction = this.db.transaction([this.sessionStoreName], 'readwrite');
      const store = transaction.objectStore(this.sessionStoreName);
      const getRequest = store.get(sessionId);

      getRequest.onsuccess = () => {
        const session = getRequest.result;
        if (!session) {
          reject(new Error('会话不存在'));
          return;
        }

        const updatedSession = {
          ...session,
          ...updates,
          updatedAt: new Date().toISOString()
        };

        const putRequest = store.put(updatedSession);
        
        putRequest.onsuccess = () => {
          console.log('会话更新成功:', sessionId);
          resolve();
        };

        putRequest.onerror = () => {
          console.error('会话更新失败:', putRequest.error);
          reject(putRequest.error);
        };
      };

      getRequest.onerror = () => {
        console.error('获取会话失败:', getRequest.error);
        reject(getRequest.error);
      };
    });
  }

  // 删除会话及其所有消息
  async deleteSession(sessionId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const transaction = this.db.transaction([this.sessionStoreName, this.messageStoreName], 'readwrite');
      
      // 删除会话
      const sessionStore = transaction.objectStore(this.sessionStoreName);
      const deleteSessionRequest = sessionStore.delete(sessionId);

      // 删除相关消息
      const messageStore = transaction.objectStore(this.messageStoreName);
      const messageIndex = messageStore.index('sessionId');
      const getMessagesRequest = messageIndex.getAll(sessionId);

      let sessionsDeleted = false;
      let messagesDeleted = false;

      deleteSessionRequest.onsuccess = () => {
        sessionsDeleted = true;
        if (messagesDeleted) {
          console.log('会话删除成功:', sessionId);
          resolve();
        }
      };

      getMessagesRequest.onsuccess = () => {
        const messages = getMessagesRequest.result;
        if (messages.length === 0) {
          messagesDeleted = true;
          if (sessionsDeleted) {
            console.log('会话删除成功:', sessionId);
            resolve();
          }
          return;
        }

        let deletedCount = 0;
        messages.forEach(message => {
          const deleteRequest = messageStore.delete(message.id);
          deleteRequest.onsuccess = () => {
            deletedCount++;
            if (deletedCount === messages.length) {
              messagesDeleted = true;
              if (sessionsDeleted) {
                console.log('会话删除成功:', sessionId);
                resolve();
              }
            }
          };
        });
      };

      transaction.onerror = () => {
        console.error('删除会话失败:', transaction.error);
        reject(transaction.error);
      };
    });
  }

  // 保存消息
  async saveMessage(sessionId: string, role: 'user' | 'assistant', content: string, timestamp: string): Promise<AiSessionMessage> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const now = new Date().toISOString();
      const message: AiSessionMessage = {
        id: this.generateId(),
        sessionId,
        role,
        content,
        timestamp,
        createdAt: now
      };

      const transaction = this.db.transaction([this.messageStoreName, this.sessionStoreName], 'readwrite');
      
      // 保存消息
      const messageStore = transaction.objectStore(this.messageStoreName);
      const addMessageRequest = messageStore.add(message);

      addMessageRequest.onsuccess = () => {
        console.log('消息写入消息表成功', { id: message.id, sessionId, role, contentPreview: content.slice(0, 50) });
        // 更新会话的消息计数和最后一条消息
        const sessionStore = transaction.objectStore(this.sessionStoreName);
        const getSessionRequest = sessionStore.get(sessionId);

        getSessionRequest.onsuccess = () => {
          const session = getSessionRequest.result;
          if (session) {
            session.messageCount = (session.messageCount || 0) + 1;
            session.lastMessage = content.substring(0, 100); // 只保存前100个字符
            session.updatedAt = now;

            const updateSessionRequest = sessionStore.put(session);
            updateSessionRequest.onsuccess = () => {
              console.log('消息保存成功并更新会话计数', { messageId: message.id, sessionId, role, messageCount: session.messageCount });
              resolve(message);
            };
            updateSessionRequest.onerror = () => {
              console.error('更新会话计数失败:', updateSessionRequest.error);
              resolve(message); // 即使会话统计失败，消息本体已写入
            };
          } else {
            console.log('消息保存成功，但会话不存在:', message.id);
            resolve(message);
          }
        };
      };

      addMessageRequest.onerror = () => {
        console.error('消息保存失败:', addMessageRequest.error);
        reject(addMessageRequest.error);
      };
    });
  }

  // 获取会话消息
  async getSessionMessages(sessionId: string): Promise<AiSessionMessage[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const transaction = this.db.transaction([this.messageStoreName], 'readonly');
      const store = transaction.objectStore(this.messageStoreName);
      const index = store.index('sessionId');
      const request = index.getAll(sessionId);

      request.onsuccess = () => {
        // 按创建时间正序排列
        const messages = request.result.sort((a, b) => 
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        console.log('获取会话消息成功，共', messages.length, '条消息');
        resolve(messages);
      };

      request.onerror = () => {
        console.error('获取会话消息失败:', request.error);
        reject(request.error);
      };
    });
  }

  // 清空所有数据
  async clearAll(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const transaction = this.db.transaction([this.sessionStoreName, this.messageStoreName], 'readwrite');
      
      const clearSessions = transaction.objectStore(this.sessionStoreName).clear();
      const clearMessages = transaction.objectStore(this.messageStoreName).clear();

      let sessionsCleared = false;
      let messagesCleared = false;

      clearSessions.onsuccess = () => {
        sessionsCleared = true;
        if (messagesCleared) {
          console.log('所有AI会话数据清空成功');
          resolve();
        }
      };

      clearMessages.onsuccess = () => {
        messagesCleared = true;
        if (sessionsCleared) {
          console.log('所有AI会话数据清空成功');
          resolve();
        }
      };

      transaction.onerror = () => {
        console.error('清空数据失败:', transaction.error);
        reject(transaction.error);
      };
    });
  }

  // 关闭数据库连接
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
      console.log('AI会话数据库连接已关闭');
    }
  }
}

// 创建单例实例
export const aiSessionDB = new AiSessionDB();

// 重新导出类型
export type { AiSession, AiSessionMessage } from '@/types/AiSession';
