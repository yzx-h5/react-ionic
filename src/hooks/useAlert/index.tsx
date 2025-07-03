import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { useHistory } from 'react-router-dom';
import { IonAlert } from '@ionic/react';
interface AlertContextProps {
  children: ReactNode;
}

interface AlertData {
  message: string;
}

interface AlertContextValue {
  showAlert: (message: string) => void;
  hideAlert: () => void;
}

const AlertContext = createContext<AlertContextValue | undefined>(undefined);

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};

export const AlertProvider: React.FC<AlertContextProps> = ({ children }) => {
  const [alertData, setAlertData] = useState<AlertData | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const history = useHistory();
  
  const showAlert = useCallback((message: string) => {
    setAlertData({ message });
    setIsOpen(true);
  }, []);

  const hideAlert = useCallback(() => {
    // 预留给将来的实现
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <AlertContext.Provider value={ { showAlert, hideAlert } }>
      { children }
      { alertData && (
        <IonAlert
          isOpen={ isOpen }
          translucent
          animated
          backdropDismiss
          message={ alertData.message }
          buttons={ [{
            text: 'Close',
            role: 'cancel',
            handler: () => {
              if (alertData.message === 'Token is invalid') {
                history.push('/');
              }
            }
          }] }
          cssClass='err-massage-alert'
          onDidDismiss={ () => { handleClose() } }
        ></IonAlert>
      ) }
    </AlertContext.Provider>
  );
};
