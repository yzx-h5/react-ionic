import CryptoJS from 'crypto-js';
import moment from 'moment';
import { get } from 'lodash';
import { store } from '@/redux/store';
import { MessageType, StreamingMessage } from '@/types/Message';
import * as icons from 'ionicons/icons';

import config from '@/config';
const { baseURL, dbName, storeName, maxCacheSize } = get(store.getState(), 'config') || config;

/**
 * 加密 password 用于 HTTP 请求
 * @param password 
 * @returns 
 */
export const encryptPassword = (password: string | CryptoJS.lib.WordArray): string => {
  return CryptoJS.AES.encrypt(password, config.secretKey).toString();
};

/**
 * 格式化日期
 * @param date 
 * @param type 
 * @returns 
 */
export const formatDate = (date: string, type = 'YYYY-MM-DD HH:mm:ss'): string => {
  return moment(date).format(type);
};

/**
 * 高亮显示搜索文本
 * @param text 
 * @param searchText 
 * @returns 
 */
export const highlightSearchText = (text: string, searchText: string): string => {
  if (!searchText) return text;
  const regex = new RegExp(`(${searchText})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
};

/**
 * 打开 IndexedDB 数据库
 * @returns 
 */
const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, 1);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName, { keyPath: 'thumbnail' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = (event) => reject(`IndexedDB error: ${(event.target as any).errorCode}`);
  });
};

/**
 * 从 IndexedDB 获取图片
 * @param thumbnail 
 * @returns 
 */
const getImageFromDB = async (thumbnail: string): Promise<string | null> => {
  try {
    if (!thumbnail) return null;
    const db = await openDB();
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    return new Promise((resolve, reject) => {
      const request = store.get(thumbnail);
      request.onsuccess = () => resolve(request.result?.dataUrl || null);
      request.onerror = () => reject(null);
    });
  } catch (error) {
    console.error('Error accessing IndexedDB:', error);
    return null;
  }
};

/**
 * 邮箱水印
 * @param email 
 * 
 */
export const maskEmail = (email: string) => {
  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailPattern.test(email)) {
    throw new Error('无效的邮箱地址');
  }
  const [username, domain] = email.split('@');
  const maskedUsername = username.charAt(0) + '*'.repeat(username.length - 1);
  return `${maskedUsername}@${domain}`;
}

/**
 * 保存图片到 IndexedDB
 * @param thumbnail 
 * @param dataUrl 
 */
export const saveImageToDB = async (thumbnail: string, dataUrl: string): Promise<void> => {
  try {
    if (!thumbnail || !dataUrl) return;
    const db = await openDB();
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);

    // 执行 put 操作
    store.put({ thumbnail, dataUrl });

    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => {
        checkCacheSize(db).then(resolve).catch(reject);
      };
      transaction.onerror = () => {
        reject('Transaction failed while saving image.');
      };
    });
  } catch (error) {
    console.error('Error saving image to DB:', error);
  }
};

/**
 * 检查缓存大小，超过限制时删除最旧的图片
 * @param db 
 */
const checkCacheSize = async (db: IDBDatabase): Promise<void> => {
  try {
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const countRequest = store.count();

    const count: number = await new Promise((resolve, reject) => {
      countRequest.onsuccess = () => resolve(countRequest.result);
      countRequest.onerror = () => reject('Error counting cached images');
    });

    if (count > Number(maxCacheSize)) {
      await removeOldestImage(db);
    }
  } catch (error) {
    console.error('Error checking cache size:', error);
  }
};

/**
 * 移除 IndexedDB 中最旧的图片
 * @param db 
 */
const removeOldestImage = async (db: IDBDatabase): Promise<void> => {
  try {
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const cursorRequest = store.openCursor();

    await new Promise<void>((resolve, reject) => {
      cursorRequest.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
        if (cursor) {
          cursor.delete();
          resolve();
        } else {
          reject('No images to remove');
        }
      };
      cursorRequest.onerror = () => reject('Error removing oldest image');
    });
  } catch (error) {
    console.error('Error removing oldest image:', error);
  }
};

export const deleteImage = async (thumbnail: string): Promise<void> => {
  try {
    if (!thumbnail) return;

    const db = await openDB();
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const deleteRequest = store.delete(thumbnail);

    // 监听删除操作的成功和错误事件
    await new Promise<void>((resolve, reject) => {
      deleteRequest.onsuccess = () => resolve();
      deleteRequest.onerror = () => reject('Failed to delete the specified image');
    });
  } catch (error) {
    console.error('Error deleting image from DB:', error);
  }
};

/**
 * 获取图片 URL，如果图片已缓存则从 IndexedDB 获取，否则从服务器获取并缓存
 * @param thumbnail 
 * @param token 
 * @returns 
 */
export const getImageUrl = async (thumbnail: string, token: string): Promise<string> => {
  try {
    if (!thumbnail) return '/image/null.png';
    const cachedImage = await getImageFromDB(thumbnail);
    if (cachedImage) {
      return cachedImage;
    }
    const imageUrl = `${baseURL}/file/get?docId=${thumbnail}&token=${token}`;

    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    if (get(response, 'statusCode') === 400) {
      return '/image/reviewing.png';
    }
    const blob = await response.blob();

    // 检查blob是否有效且有数据
    if (!blob || blob.size === 0) {
      return '/image/reviewing.png';
    }

    const reader = new FileReader();
    const dataUrl: string = await new Promise((resolve, reject) => {
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => reject('Error reading blob as data URL');
      reader.readAsDataURL(blob);
    });

    // 只有在成功获取到有效数据时才保存到数据库
    await saveImageToDB(thumbnail, dataUrl);
    return dataUrl;

  } catch (error) {
    console.error('Error fetching or caching image:', error);
    return '/image/null.png';
  }
};

/**
 * 文本截断函数：超过指定字符数显示省略号
 * @param text 需要截断的文本
 * @param maxLength 最大字符长度，默认为10
 * @returns 截断后的文本
 */
export const truncateText = (text: string, maxLength: number = 10): string => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * 检查消息是否为流式消息
 * @param msg 消息对象
 * @returns 是否为流式消息
 */
export const isStreamingMessage = (msg: MessageType): msg is StreamingMessage => {
  return 'isStreaming' in msg && msg.isStreaming;
};

/**
 * 格式化相对时间（中文友好）
 * @param dateString 日期字符串
 * @returns 格式化后的时间字符串
 */
export const formatRelativeTime = (dateString?: string): string => {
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

/**
 * 获取 Ionicons 图标，处理格式错误的图标名称
 * 支持多种命名格式的自动转换：
 * - 全小写：barchartoutline → barChartOutline
 * - kebab-case：bar-chart-outline → barChartOutline
 * - 大小写混合等
 * 
 * @param iconName 图标名称（支持多种格式）
 * @returns Ionicons 图标对象，如果未找到则返回默认图标
 */
export const getIconByName = (iconName: string | undefined): string => {
  const defaultIcon = icons.ellipsisHorizontalOutline;
  
  if (!iconName) {
    return defaultIcon;
  }
  const icon = get(icons, iconName);
  if (icon) {
    return icon;
  }
  const lowerFirstChar = iconName.charAt(0).toLowerCase() + iconName.slice(1);
  const lowerIcon = get(icons, lowerFirstChar);
  if (lowerIcon) {
    return lowerIcon;
  }
  const camelCase = iconName.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
  const camelIcon = get(icons, camelCase);
  if (camelIcon) {
    return camelIcon;
  }
  
  const patterns = [
    iconName.replace(/(outline|sharp|fill)$/i, (match) => match.charAt(0).toUpperCase() + match.slice(1)),
    iconName
      .replace(/controller/gi, 'Controller')
      .replace(/outline/gi, 'Outline')
      .replace(/sharp/gi, 'Sharp')
      .replace(/fill/gi, 'Fill')
      .replace(/chart/gi, 'Chart')
      .replace(/bar/gi, 'Bar')
      .replace(/home/gi, 'Home')
      .replace(/food/gi, 'Food')
      .replace(/fast/gi, 'Fast')
      .replace(/person/gi, 'Person')
      .replace(/bookmarks/gi, 'Bookmarks')
      .replace(/game/gi, 'Game'),
  ];
  
  for (const pattern of patterns) {
    const patternIcon = get(icons, pattern);
    if (patternIcon) {
      return patternIcon;
    }
  }
  
  return defaultIcon;
};
