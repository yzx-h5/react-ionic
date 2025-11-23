
export interface ComponentConfig {
  type: string;
  label: string;
  icon: string;
  category: string;
  defaultProps: Record<string, any>;
  defaultChildren?: string[];
  propsSchema: PropSchema[];
}


export interface PropSchema {
  name: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'color' | 'select' | 'textarea' | 'array';
  defaultValue?: any;
  options?: { label: string; value: any }[];
}


export interface GridCellConfig {
  id: string; 
  style?: React.CSSProperties; 
  props?: {
    [key: string]: any; 
    width?: string; 
    height?: string; 
    justifyContent?: string; 
    alignItems?: string; 
    padding?: string; 
    backgroundColor?: string; 
    border?: string; 
    borderRadius?: string; 
    gridColumn?: string; 
    gridRow?: string; 
    flexGrow?: number; 
    flexShrink?: number; 
    flexBasis?: string; 
  };
}


export interface ComponentInstance {
  id: string;
  type: string;
  props: Record<string, any>;
  children?: ComponentInstance[]; 
  style?: React.CSSProperties;
  cellId?: string; 
  cellsConfig?: GridCellConfig[]; 
  className?: string; 
  customCss?: string; 
  events?: ComponentEvent[]; 
}


export enum ComponentCategory {
  BASIC = 'basic',
  LAYOUT = 'layout',
  FORM = 'form',
  DATA = 'data',
  FEEDBACK = 'feedback',
  CUSTOM = 'custom',
}

export type ComponentEventTrigger = 'click' | 'change' | 'load';

export interface ComponentEvent {
  type: ComponentEventTrigger;
  code: string; 
  description?: string;
}

