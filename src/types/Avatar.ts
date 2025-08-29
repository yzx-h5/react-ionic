export interface AvatarProps {
  docId: string;
  alt?: string;
  className?: string;
  shape?: 'circle' | 'square'; // 添加shape参数，支持圆形和方形
  width?: string; // 头像宽度，支持百分比或px，默认30px
  height?: string; // 头像高度，支持百分比或px，默认30px
  enablePreview?: boolean; // 是否启用点击预览大图
} 