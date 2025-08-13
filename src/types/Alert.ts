import { ReactNode } from 'react';

// Alert Provider 组件的 props 类型
export interface AlertContextProps {
  children: ReactNode;
}

// Alert 数据结构类型
export interface AlertData {
  message: string;
}

// Alert Context 值类型
export interface AlertContextValue {
  showAlert: (message: string) => void;
  hideAlert: () => void;
}
