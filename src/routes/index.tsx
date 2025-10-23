import React, { Suspense, useRef } from 'react';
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

// 创建稳定的包装组件，避免每次渲染都创建新组件
const LoginWrapper: React.FC = () => (
  <Suspense fallback={<LoadingSpinner />}>
    <Login />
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
                <Route exact path="/" component={LoginWrapper} />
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
