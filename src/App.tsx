import { IonApp, setupIonicReact } from '@ionic/react';
import { AlertProvider } from '@/hooks/useAlert';
import { LoadingProvider } from '@/hooks/useLoading';
import { Provider } from 'react-redux';
import { store, persistor } from '@/redux/store';
import { PersistGate } from 'redux-persist/integration/react';
import AppRoute from './routes/index';
import './theme/variables.scss';

setupIonicReact(
  {
    rippleEffect: false,
    mode: 'ios',
    innerHTMLTemplatesEnabled: true,
  });
const App: React.FC = () => (
  <IonApp>
    <Provider store={store}>
     <PersistGate loading={null} persistor={persistor}>
      <AlertProvider>
        <LoadingProvider>
          <AppRoute />
        </LoadingProvider>
      </AlertProvider>
      </PersistGate>
    </Provider>
  </IonApp>
);

export default App;

