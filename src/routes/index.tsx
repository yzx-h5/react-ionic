import React from 'react';
import { Route, BrowserRouter as Router, Switch } from 'react-router-dom';
import { CSSTransition, TransitionGroup } from 'react-transition-group';

import { IonRouterOutlet } from '@ionic/react';
import Guard from '@/guards/authGuard';
import Login from '@/pages/login';
import Dashboard from '@/pages/dashboard';
import '@/theme/index.scss';

const AppRoute: React.FC = () => (
  <Router>
    <IonRouterOutlet>
      <TransitionGroup>
        <CSSTransition
          classNames='fade'
          timeout={ 300 }
        >
          <Switch>
            <Route exact path="/" component={ Login } />
            <Guard path="/dashboard" component={ Dashboard } />
          </Switch>
        </CSSTransition>
      </TransitionGroup>
    </IonRouterOutlet>
  </Router>
);

export default AppRoute;
