import { ReactNode } from 'react';

// Loading Provider 组件的 props 类型
export interface LoadingContextProps {
  children: ReactNode;
}

// Loading Context 值类型
export interface LoadingContextValue {
  startLoading: () => void;
  stopLoading: () => void;
}
