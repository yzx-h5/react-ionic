import CryptoJS from 'crypto-js';
import moment from 'moment';
import { get } from 'lodash';
import { store } from '@/redux/store';
import { MessageType, StreamingMessage } from '@/types/Message';
import {
  ellipsisHorizontalOutline,
  homeOutline,
  personOutline,
  settingsOutline,
  menuOutline,
  addOutline,
  createOutline,
  trashOutline,
  refreshOutline,
  closeOutline,
  checkmarkOutline,
  searchOutline,
  arrowBackOutline,
  arrowForwardOutline,
  chevronDownOutline,
  chevronForwardOutline,
  chevronBackOutline,
  expandOutline,
  contractOutline,
  downloadOutline,
  cloudOutline,
  cloudUploadOutline,
  cloudDownloadOutline,
  keyOutline,
  eyeOutline,
  eyeOffOutline,
  notificationsOutline,
  mailOutline,
  callOutline,
  locationOutline,
  mapOutline,
  navigateOutline,
  compassOutline,
  timeOutline,
  calendarOutline,
  bookmarkOutline,
  bookmarksOutline,
  starOutline,
  flagOutline,
  warningOutline,
  alertOutline,
  informationCircleOutline,
  helpCircleOutline,
  documentTextOutline,
  documentOutline,
  copyOutline,
  cutOutline,
  folderOutline,
  fileTrayOutline,
  imageOutline,
  imagesOutline,
  cameraOutline,
  videocamOutline,
  musicalNoteOutline,
  micOutline,
  volumeHighOutline,
  volumeMuteOutline,
  playOutline,
  pauseOutline,
  stopOutline,
  playSkipForwardOutline,
  playSkipBackOutline,
  playForwardOutline,
  playBackOutline,
  repeatOutline,
  shuffleOutline,
  listOutline,
  gridOutline,
  appsOutline,
  reorderThreeOutline,
  reorderTwoOutline,
  reorderFourOutline,
  optionsOutline,
  filterOutline,
  funnelOutline,
  swapVerticalOutline,
  swapHorizontalOutline,
  codeOutline,
  codeSlashOutline,
  terminalOutline,
  gitBranchOutline,
  gitNetworkOutline,
  shareOutline,
  sendOutline,
  paperPlaneOutline,
  chatbubbleOutline,
  chatbubblesOutline,
  textOutline,
  readerOutline,
  newspaperOutline,
  logoReact,
  logoVue,
  logoAngular,
  logoIonic,
  logoCapacitor,
  logoNodejs,
  logoNpm,
  logoGithub,
  logoGitlab,
  logoBitbucket,
  logoDocker,
  logoFigma,
  logoSlack,
  logoDiscord,
  logoWindows,
  logoApple,
  logoAndroid,
  logoChrome,
  logoFirefox,
  logoEdge,
  logoTwitter,
  logoFacebook,
  logoInstagram,
  logoLinkedin,
  logoYoutube,
  logoVimeo,
  logoPwa,
  logoMarkdown,
  logoTableau,
  sparkles,
  pulseOutline,
  analyticsOutline,
  statsChartOutline,
  barChartOutline,
  pieChartOutline,
  trendingUpOutline,
  trendingDownOutline,
  serverOutline,
  hardwareChipOutline,
  wifiOutline,
  bluetoothOutline,
  batteryFullOutline,
  batteryHalfOutline,
  batteryDeadOutline,
  powerOutline,
  flashOutline,
  flashOffOutline,
  sunnyOutline,
  moonOutline,
  contrastOutline,
  colorFillOutline,
  colorPaletteOutline,
  brushOutline,
  pencilOutline,
  constructOutline,
  hammerOutline,
  buildOutline,
  cogOutline,
  cogSharp,
  saveOutline,
  printOutline,
  archiveOutline,
  trashBinOutline,
  openOutline,
  linkOutline,
  unlinkOutline,
  attachOutline,
  atOutline,
  planetOutline,
  rocketOutline,
  airplaneOutline,
  carOutline,
  busOutline,
  trainOutline,
  boatOutline,
  bicycleOutline,
  walkOutline,
  fitnessOutline,
  heartOutline,
  heartDislikeOutline,
  heartHalfOutline,
  happyOutline,
  sadOutline,
  thumbsUpOutline,
  thumbsDownOutline,
  exitOutline,
  enterOutline,
  logOutOutline,
  logInOutline,
  personAddOutline,
  personRemoveOutline,
  peopleOutline,
  peopleCircleOutline,
  bodyOutline,
  accessibilityOutline,
  femaleOutline,
  maleOutline,
  transgenderOutline,
  bandageOutline,
  beakerOutline,
  flaskOutline,
  thermometerOutline,
  medkitOutline,
  pulse,
  gameControllerOutline,
  headsetOutline,
  glassesOutline,
  idCardOutline,
  keypadOutline,
  libraryOutline,
  cartOutline,
  basketOutline,
  bagOutline,
  walletOutline,
  cashOutline,
  cardOutline,
  ticketOutline,
  giftOutline,
  ribbonOutline,
  diamondOutline,
  trophyOutline,
  medalOutline,
  shieldOutline,
  shieldCheckmarkOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  addCircleOutline,
  removeCircleOutline,
  arrowUpCircleOutline,
  arrowDownCircleOutline,
  arrowBackCircleOutline,
  arrowForwardCircleOutline,
  caretUpOutline,
  caretDownOutline,
  caretBackOutline,
  caretForwardOutline,
} from 'ionicons/icons';

// 常用图标映射表，用于 getIconByName 动态查找
const iconMap: Record<string, any> = {
  ellipsisHorizontalOutline,
  homeOutline,
  personOutline,
  settingsOutline,
  menuOutline,
  addOutline,
  createOutline,
  trashOutline,
  refreshOutline,
  closeOutline,
  checkmarkOutline,
  searchOutline,
  arrowBackOutline,
  arrowForwardOutline,
  chevronDownOutline,
  chevronForwardOutline,
  chevronBackOutline,
  expandOutline,
  contractOutline,
  downloadOutline,
  cloudOutline,
  cloudUploadOutline,
  cloudDownloadOutline,
  keyOutline,
  eyeOutline,
  eyeOffOutline,
  notificationsOutline,
  mailOutline,
  callOutline,
  locationOutline,
  mapOutline,
  navigateOutline,
  compassOutline,
  timeOutline,
  calendarOutline,
  bookmarkOutline,
  bookmarksOutline,
  starOutline,
  flagOutline,
  warningOutline,
  alertOutline,
  informationCircleOutline,
  helpCircleOutline,
  documentTextOutline,
  documentOutline,
  copyOutline,
  cutOutline,
  folderOutline,
  fileTrayOutline,
  imageOutline,
  imagesOutline,
  cameraOutline,
  videocamOutline,
  musicalNoteOutline,
  micOutline,
  volumeHighOutline,
  volumeMuteOutline,
  playOutline,
  pauseOutline,
  stopOutline,
  playSkipForwardOutline,
  playSkipBackOutline,
  playForwardOutline,
  playBackOutline,
  repeatOutline,
  shuffleOutline,
  listOutline,
  gridOutline,
  appsOutline,
  reorderThreeOutline,
  reorderTwoOutline,
  reorderFourOutline,
  optionsOutline,
  filterOutline,
  funnelOutline,
  swapVerticalOutline,
  swapHorizontalOutline,
  codeOutline,
  codeSlashOutline,
  terminalOutline,
  gitBranchOutline,
  gitNetworkOutline,
  shareOutline,
  sendOutline,
  paperPlaneOutline,
  chatbubbleOutline,
  chatbubblesOutline,
  textOutline,
  readerOutline,
  newspaperOutline,
  logoReact,
  logoVue,
  logoAngular,
  logoIonic,
  logoCapacitor,
  logoNodejs,
  logoNpm,
  logoGithub,
  logoGitlab,
  logoBitbucket,
  logoDocker,
  logoFigma,
  logoSlack,
  logoDiscord,
  logoWindows,
  logoApple,
  logoAndroid,
  logoChrome,
  logoFirefox,
  logoEdge,
  logoTwitter,
  logoFacebook,
  logoInstagram,
  logoLinkedin,
  logoYoutube,
  logoVimeo,
  logoPwa,
  logoMarkdown,
  logoTableau,
  sparkles,
  pulseOutline,
  analyticsOutline,
  statsChartOutline,
  barChartOutline,
  pieChartOutline,
  trendingUpOutline,
  trendingDownOutline,
  serverOutline,
  hardwareChipOutline,
  wifiOutline,
  bluetoothOutline,
  batteryFullOutline,
  batteryHalfOutline,
  batteryDeadOutline,
  powerOutline,
  flashOutline,
  flashOffOutline,
  sunnyOutline,
  moonOutline,
  contrastOutline,
  colorFillOutline,
  colorPaletteOutline,
  brushOutline,
  pencilOutline,
  constructOutline,
  hammerOutline,
  buildOutline,
  cogOutline,
  cogSharp,
  saveOutline,
  printOutline,
  archiveOutline,
  trashBinOutline,
  openOutline,
  linkOutline,
  unlinkOutline,
  attachOutline,
  atOutline,
  planetOutline,
  rocketOutline,
  airplaneOutline,
  carOutline,
  busOutline,
  trainOutline,
  boatOutline,
  bicycleOutline,
  walkOutline,
  fitnessOutline,
  heartOutline,
  heartDislikeOutline,
  heartHalfOutline,
  happyOutline,
  sadOutline,
  thumbsUpOutline,
  thumbsDownOutline,
  exitOutline,
  enterOutline,
  logOutOutline,
  logInOutline,
  personAddOutline,
  personRemoveOutline,
  peopleOutline,
  peopleCircleOutline,
  bodyOutline,
  accessibilityOutline,
  femaleOutline,
  maleOutline,
  transgenderOutline,
  bandageOutline,
  beakerOutline,
  flaskOutline,
  thermometerOutline,
  medkitOutline,
  pulse,
  gameControllerOutline,
  headsetOutline,
  glassesOutline,
  idCardOutline,
  keypadOutline,
  libraryOutline,
  cartOutline,
  basketOutline,
  bagOutline,
  walletOutline,
  cashOutline,
  cardOutline,
  ticketOutline,
  giftOutline,
  ribbonOutline,
  diamondOutline,
  trophyOutline,
  medalOutline,
  shieldOutline,
  shieldCheckmarkOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  addCircleOutline,
  removeCircleOutline,
  arrowUpCircleOutline,
  arrowDownCircleOutline,
  arrowBackCircleOutline,
  arrowForwardCircleOutline,
  caretUpOutline,
  caretDownOutline,
  caretBackOutline,
  caretForwardOutline,
};

import config from '@/config';
const { baseURL, dbName, storeName, maxCacheSize } = get(store.getState(), 'config') || config;


export const encryptPassword = (password: string | CryptoJS.lib.WordArray): string => {
  return CryptoJS.AES.encrypt(password, config.secretKey).toString();
};

export const formatDate = (date: string, type = 'YYYY-MM-DD HH:mm:ss'): string => {
  return moment(date).format(type);
};

export const highlightSearchText = (text: string, searchText: string): string => {
  if (!searchText) return text;
  const regex = new RegExp(`(${searchText})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
};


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


export const maskEmail = (email: string) => {
  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailPattern.test(email)) {
    throw new Error('无效的邮箱地址');
  }
  const [username, domain] = email.split('@');
  const maskedUsername = username.charAt(0) + '*'.repeat(username.length - 1);
  return `${maskedUsername}@${domain}`;
}


export const saveImageToDB = async (thumbnail: string, dataUrl: string): Promise<void> => {
  try {
    if (!thumbnail || !dataUrl) return;
    const db = await openDB();
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);

    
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

    
    await new Promise<void>((resolve, reject) => {
      deleteRequest.onsuccess = () => resolve();
      deleteRequest.onerror = () => reject('Failed to delete the specified image');
    });
  } catch (error) {
    console.error('Error deleting image from DB:', error);
  }
};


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

    
    if (!blob || blob.size === 0) {
      return '/image/reviewing.png';
    }

    const reader = new FileReader();
    const dataUrl: string = await new Promise((resolve, reject) => {
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => reject('Error reading blob as data URL');
      reader.readAsDataURL(blob);
    });

    
    await saveImageToDB(thumbnail, dataUrl);
    return dataUrl;

  } catch (error) {
    console.error('Error fetching or caching image:', error);
    return '/image/null.png';
  }
};


export const truncateText = (text: string, maxLength: number = 10): string => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};


export const isStreamingMessage = (msg: MessageType): msg is StreamingMessage => {
  return 'isStreaming' in msg && msg.isStreaming;
};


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
  
  
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};


export const getIconByName = (iconName: string | undefined): any => {
  const defaultIcon = ellipsisHorizontalOutline;
  
  if (!iconName) {
    return defaultIcon;
  }

  // 尝试直接匹配
  const directMatch = iconMap[iconName];
  if (directMatch) {
    return directMatch;
  }

  // 首字母小写匹配
  const lowerFirstChar = iconName.charAt(0).toLowerCase() + iconName.slice(1);
  const lowerMatch = iconMap[lowerFirstChar];
  if (lowerMatch) {
    return lowerMatch;
  }

  // kebab-case 转 camelCase 匹配
  const camelCase = iconName.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
  const camelMatch = iconMap[camelCase];
  if (camelMatch) {
    return camelMatch;
  }

  // 尝试常见变体模式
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
    const patternMatch = iconMap[pattern];
    if (patternMatch) {
      return patternMatch;
    }
  }

  return defaultIcon;
};

export const formatTime = (timeString: string) => {
  const date = new Date(timeString);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
};

export const formatMonthDay = (timeString: string) => {
  const date = new Date(timeString);
  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit'
  });
};