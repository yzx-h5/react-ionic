// StatCard 组件属性接口
export interface StatCardProps {
  title: string;
  value: number;
  color: 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger';
  icon: string;
  unit?: string;
  onClick?: () => void;
  disabled?: boolean;
}
