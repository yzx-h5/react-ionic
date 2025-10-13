// 组件类型定义
export interface ComponentConfig {
  type: string;
  label: string;
  icon: string;
  category: string;
  defaultProps: Record<string, any>;
  defaultChildren?: string[];
  propsSchema: PropSchema[];
}

// 属性配置项
export interface PropSchema {
  name: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'color' | 'select' | 'textarea' | 'array';
  defaultValue?: any;
  options?: { label: string; value: any }[];
}

// 组件实例
export interface ComponentInstance {
  id: string;
  type: string;
  props: Record<string, any>;
  children?: ComponentInstance[]; // 支持嵌套子组件
  style?: React.CSSProperties;
  cellId?: string; // 用于网格布局，标记组件属于哪个单元格
}

// 组件分类
export enum ComponentCategory {
  BASIC = 'basic',
  LAYOUT = 'layout',
  FORM = 'form',
  DATA = 'data',
  FEEDBACK = 'feedback',
  CUSTOM = 'custom',
}

