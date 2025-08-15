// 富文本编辑器配置选项类型定义

// 字体选项配置
export interface FontOption {
  text: string;
  value: string;
}

export const fontOptions: FontOption[] = [
  { text: 'Sans Serif', value: '' },
  { text: 'Serif', value: 'serif' },
  { text: 'Monospace', value: 'monospace' },
  { text: '宋体', value: 'SimSun' },
  { text: '黑体', value: 'SimHei' },
  { text: '微软雅黑', value: 'Microsoft-YaHei' },
  { text: '楷体', value: 'KaiTi' },
  { text: '仿宋', value: 'FangSong' }
];

// 标题选项配置
export interface HeaderOption {
  text: string;
  value: false | 1 | 2 | 3 | 4 | 5 | 6;
}

export const headerOptions: HeaderOption[] = [
  { text: '正文', value: false },
  { text: '标题 1', value: 1 },
  { text: '标题 2', value: 2 },
  { text: '标题 3', value: 3 },
  { text: '标题 4', value: 4 },
  { text: '标题 5', value: 5 },
  { text: '标题 6', value: 6 }
];

// 字体大小选项配置
export interface SizeOption {
  text: string;
  value: 'small' | false | 'large' | 'huge';
}

export const sizeOptions: SizeOption[] = [
  { text: '小号', value: 'small' },
  { text: '普通', value: false },
  { text: '大号', value: 'large' },
  { text: '超大', value: 'huge' }
];
