// 可见性选项类型定义
export interface VisibilityOption {
  value: string;
  label: string;
}

// 可见性选项常量
export const VISIBILITY_OPTIONS: VisibilityOption[] = [
  { value: 'false', label: '私密' },
  { value: 'true', label: '公开' }
];
