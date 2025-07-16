import React, { Suspense } from 'react';
import { Route, BrowserRouter as Router, Switch } from 'react-router-dom';
import { CSSTransition, TransitionGroup } from 'react-transition-group';

import { IonRouterOutlet, IonSpinner } from '@ionic/react';
import Guard from '@/guards/authGuard';
import '@/theme/index.scss';

// 路由懒加载
const Login = React.lazy(() => import('@/pages/login'));
const Dashboard = React.lazy(() => import('@/pages/dashboard'));

// 加载组件
const LoadingSpinner: React.FC = () => (
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '100vh' 
  }}>
    <IonSpinner name="crescent" />
  </div>
);

const AppRoute: React.FC = () => (
  <Router>
    <IonRouterOutlet>
      <TransitionGroup>
        <CSSTransition
          classNames='fade'
          timeout={ 300 }
        >
          <Switch>
            <Route exact path="/" render={() => (
              <Suspense fallback={<LoadingSpinner />}>
                <Login />
              </Suspense>
            )} />
            <Guard path="/dashboard" component={() => (
              <Suspense fallback={<LoadingSpinner />}>
                <Dashboard />
              </Suspense>
            )} />
          </Switch>
        </CSSTransition>
      </TransitionGroup>
    </IonRouterOutlet>
  </Router>
);

export default AppRoute;
