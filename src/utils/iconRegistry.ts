// 图标注册表 - 统一管理所有图标导入
import {
  // 导航图标
  chevronBack,
  chevronForward,
  chevronBackOutline,
  chevronForwardOutline,
  menuOutline,
  optionsOutline,
  
  // 操作图标
  addOutline,
  createOutline,
  refreshOutline,
  trashOutline,
  closeOutline,
  closeCircle,
  
  // 状态图标
  checkmarkCircle,
  timeOutline,
  documentOutline,
  eye,
  eyeOff,
  
  // 功能图标
  caretUpOutline,
  fileTrayOutline,
  locationOutline,
  paperPlaneOutline,
  personOutline,
  sparklesOutline,
  keyOutline,
  bookmarks,
  bookmarksOutline,
  
  // 天气图标
  sunnyOutline,
  moonOutline,
  
  // 退出图标
  exitOutline,
  settingsOutline,
} from 'ionicons/icons';

// 导出所有图标
export const Icons = {
  // 导航
  chevronBack,
  chevronForward,
  chevronBackOutline,
  chevronForwardOutline,
  menuOutline,
  optionsOutline,
  
  // 操作
  addOutline,
  createOutline,
  refreshOutline,
  trashOutline,
  closeOutline,
  closeCircle,
  
  // 状态
  checkmarkCircle,
  timeOutline,
  documentOutline,
  eye,
  eyeOff,
  
  // 功能
  caretUpOutline,
  fileTrayOutline,
  locationOutline,
  paperPlaneOutline,
  personOutline,
  sparklesOutline,
  keyOutline,
  bookmarks,
  bookmarksOutline,
  
  // 天气
  sunnyOutline,
  moonOutline,
  
  // 退出
  exitOutline,
  settingsOutline,
};

// 按需导入函数
export const getIcon = (iconName: keyof typeof Icons) => {
  return Icons[iconName];
};
