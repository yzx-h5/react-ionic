import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { IonApp, setupIonicReact } from '@ionic/react';
import { store, persistor } from '@/redux/store';
import { PersistGate } from 'redux-persist/integration/react';

import { AlertProvider } from '@/hooks/useAlert';
import { LoadingProvider } from '@/hooks/useLoading';
import { ThemeProvider } from '@/hooks/themeContext';
import { initTranslate } from '@/i18n/config';
import AppRoute from './routes/index';
import './theme/variables.scss';

setupIonicReact({
  rippleEffect: false,
  mode: 'ios',
  innerHTMLTemplatesEnabled: true,
  animated: true,
  platform: {}
});

const App: React.FC = () => {
  useEffect(() => {
    const translateElement = document.getElementById('translate');
    if (translateElement) {
      initTranslate();
    }
  }, []);

  return (
    <IonApp>
      <div id="translate">
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <ThemeProvider>
              <AlertProvider>
                <LoadingProvider>
                  <AppRoute />
                </LoadingProvider>
              </AlertProvider>
            </ThemeProvider>
          </PersistGate>
        </Provider>
      </div>
    </IonApp>
  );
};

export default App;
