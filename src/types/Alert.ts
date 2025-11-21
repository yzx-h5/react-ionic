import { ReactNode } from 'react';


export interface AlertContextProps {
  children: ReactNode;
}


export interface AlertData {
  message: string;
}


export interface AlertContextValue {
  showAlert: (message: string) => void;
  hideAlert: () => void;
}
