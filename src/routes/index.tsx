import React, { Suspense, useRef, useEffect } from 'react';
import { Route, BrowserRouter as Router, Switch } from 'react-router-dom';
import { CSSTransition, TransitionGroup } from 'react-transition-group';

import { IonRouterOutlet, IonSpinner } from '@ionic/react';
import Guard from '@/guards/authGuard';
import '@/theme/index.scss';

const Start = React.lazy(() => import('@/pages/start'));
const Login = React.lazy(() => import('@/pages/login'));
const Dashboard = React.lazy(() => import('@/pages/dashboard'));

const LoadingSpinner: React.FC = () => {
  useEffect(() => {
    const loadingElement = document.querySelector('.app-loading');
    if (loadingElement) {
      loadingElement.remove();
    }
  }, []);

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column',
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      background: 'linear-gradient(180deg, #000000 0%, #0a0a0a 50%, #1a1a2e 100%)',
    }}>
      <IonSpinner name="crescent" color="primary" />
      <div style={{ 
        marginTop: '20px', 
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: '14px'
      }}>
        正在加载...
      </div>
    </div>
  );
};

const LoginWrapper: React.FC = () => (
  <Suspense fallback={<LoadingSpinner />}>
    <Login />
  </Suspense>
);

const StartWrapper: React.FC = () => (
  <Suspense fallback={<LoadingSpinner />}>
    <Start />
  </Suspense>
);

const DashboardWrapper: React.FC = () => (
  <Suspense fallback={<LoadingSpinner />}>
    <Dashboard />
  </Suspense>
);

const AppRoute: React.FC = () => {
  const nodeRef = useRef<HTMLDivElement>(null);
  
  return (
    <Router>
      <IonRouterOutlet>
        <TransitionGroup>
          <CSSTransition
            classNames='fade'
            timeout={ 300 }
            nodeRef={nodeRef}
          >
            <div ref={nodeRef}>
              <Switch>
                <Route exact path="/" component={StartWrapper} />
                <Route exact path="/login" component={LoginWrapper} />
                <Guard path="/dashboard" component={DashboardWrapper} />
              </Switch>
            </div>
          </CSSTransition>
        </TransitionGroup>
      </IonRouterOutlet>
    </Router>
  );
};

export default AppRoute;
