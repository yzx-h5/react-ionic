import { Provider } from 'react-redux';
import { IonApp, setupIonicReact } from '@ionic/react';
import { store, persistor } from '@/redux/store';
import { PersistGate } from 'redux-persist/integration/react';

import { AlertProvider } from '@/hooks/useAlert';
import { LoadingProvider } from '@/hooks/useLoading';
import { ThemeProvider } from '@/hooks/themeContext';
import AppRoute from './routes/index';
import './theme/variables.scss';

setupIonicReact({
  rippleEffect: false,
  mode: 'ios',
  innerHTMLTemplatesEnabled: true,
  animated: true,
  // 平台检测配置
  platform: {
    /** 这个配置会让Ionic在iOS上自动处理安全区域 */
  }
});


const App: React.FC = () => (
  <IonApp>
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
  </IonApp>
);

export default App;
