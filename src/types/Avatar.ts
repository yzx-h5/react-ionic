export interface AvatarProps {
  docId: string;
  alt?: string;
  className?: string;
  shape?: 'circle' | 'square'; // 添加shape参数，支持圆形和方形
} 