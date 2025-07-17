interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
  allDay?: boolean;
  description?: string;
  location?: string;
  color?: string;
}

class CalendarDB {
  private dbName = 'CalendarAppDB';
  private version = 1;
  private storeName = 'events';
  private db: IDBDatabase | null = null;

  // 初始化数据库
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => {
        console.error('IndexedDB 打开失败:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('IndexedDB 初始化成功');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // 创建对象存储
        if (!db.objectStoreNames.contains(this.storeName)) {
          const store = db.createObjectStore(this.storeName, { keyPath: 'id' });
          
          // 创建索引
          store.createIndex('start', 'start', { unique: false });
          store.createIndex('title', 'title', { unique: false });
          
          console.log('IndexedDB 对象存储创建成功');
        }
      };
    });
  }

  // 添加事件
  async addEvent(event: CalendarEvent): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.add(event);

      request.onsuccess = () => {
        console.log('事件添加成功:', event.title);
        resolve();
      };

      request.onerror = () => {
        console.error('事件添加失败:', request.error);
        reject(request.error);
      };
    });
  }

  // 更新事件
  async updateEvent(event: CalendarEvent): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.put(event);

      request.onsuccess = () => {
        console.log('事件更新成功:', event.title);
        resolve();
      };

      request.onerror = () => {
        console.error('事件更新失败:', request.error);
        reject(request.error);
      };
    });
  }

  // 删除事件
  async deleteEvent(id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(id);

      request.onsuccess = () => {
        console.log('事件删除成功:', id);
        resolve();
      };

      request.onerror = () => {
        console.error('事件删除失败:', request.error);
        reject(request.error);
      };
    });
  }

  // 获取所有事件
  async getAllEvents(): Promise<CalendarEvent[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.getAll();

      request.onsuccess = () => {
        console.log('获取所有事件成功，共', request.result.length, '个事件');
        resolve(request.result);
      };

      request.onerror = () => {
        console.error('获取事件失败:', request.error);
        reject(request.error);
      };
    });
  }

  // 根据ID获取事件
  async getEvent(id: string): Promise<CalendarEvent | null> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.get(id);

      request.onsuccess = () => {
        resolve(request.result || null);
      };

      request.onerror = () => {
        console.error('获取事件失败:', request.error);
        reject(request.error);
      };
    });
  }

  // 批量保存事件
  async saveEvents(events: CalendarEvent[]): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);

      // 清空现有数据
      const clearRequest = store.clear();
      
      clearRequest.onsuccess = () => {
        // 添加所有新事件
        let completed = 0;
        const total = events.length;

        if (total === 0) {
          resolve();
          return;
        }

        events.forEach(event => {
          const addRequest = store.add(event);
          
          addRequest.onsuccess = () => {
            completed++;
            if (completed === total) {
              console.log('批量保存事件成功，共', total, '个事件');
              resolve();
            }
          };

          addRequest.onerror = () => {
            console.error('批量保存事件失败:', addRequest.error);
            reject(addRequest.error);
          };
        });
      };

      clearRequest.onerror = () => {
        console.error('清空数据失败:', clearRequest.error);
        reject(clearRequest.error);
      };
    });
  }

  // 根据日期范围获取事件
  async getEventsByDateRange(startDate: string, endDate: string): Promise<CalendarEvent[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('数据库未初始化'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const index = store.index('start');
      const range = IDBKeyRange.bound(startDate, endDate);
      const request = index.getAll(range);

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        console.error('按日期范围获取事件失败:', request.error);
        reject(request.error);
      };
    });
  }

  // 关闭数据库连接
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
      console.log('IndexedDB 连接已关闭');
    }
  }
}

// 创建单例实例
export const calendarDB = new CalendarDB();

// 导出类型
export type { CalendarEvent }; 