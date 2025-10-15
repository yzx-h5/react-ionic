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

// 网格单元格配置
export interface GridCellConfig {
  id: string; // 单元格ID，格式为 "rowIndex_colIndex"
  style?: React.CSSProperties; // 单元格样式
  props?: {
    [key: string]: any; // 允许动态属性
    width?: string; // 单元格宽度
    height?: string; // 单元格高度
    justifyContent?: string; // 水平对齐
    alignItems?: string; // 垂直对齐
    padding?: string; // 内边距
    backgroundColor?: string; // 背景色
    border?: string; // 边框
    borderRadius?: string; // 圆角
    gridColumn?: string; // Grid 布局：列跨度
    gridRow?: string; // Grid 布局：行跨度
    flexGrow?: number; // Flex 布局：增长因子
    flexShrink?: number; // Flex 布局：收缩因子
    flexBasis?: string; // Flex 布局：基准大小
  };
}

// 组件实例
export interface ComponentInstance {
  id: string;
  type: string;
  props: Record<string, any>;
  children?: ComponentInstance[]; // 支持嵌套子组件
  style?: React.CSSProperties;
  cellId?: string; // 用于网格布局，标记组件属于哪个单元格
  cellsConfig?: GridCellConfig[]; // 网格组件的单元格配置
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

