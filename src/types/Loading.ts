import { ReactNode } from 'react';


export interface LoadingContextProps {
  children: ReactNode;
}


export interface LoadingContextValue {
  startLoading: () => void;
  stopLoading: () => void;
}
