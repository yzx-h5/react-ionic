import React, { useEffect } from 'react';
import { Route, Redirect, RouteProps, useLocation } from 'react-router-dom';
import { useIonAlert } from '@ionic/react';
import { store } from '@/redux/store';

interface GuardProps extends RouteProps {
  component: React.ComponentType<any>;
}

const Guard: React.FC<GuardProps> = ({ path, component: Component, ...rest }) => {
  const [presentAlert] = useIonAlert();
  const location = useLocation();

  const isAuthenticated = (): boolean => {
    const state = store.getState();
    return !!state.token;
  };

  useEffect(() => {
    if (!isAuthenticated()) {
      presentAlert({
        cssClass: 'warning-alert',
        header: 'Invalid Token',
        htmlAttributes: { 'aria-label': 'alert dialog' },
        message: 'Please log in again',
        buttons: [{ text: 'Close', htmlAttributes: { 'aria-label': 'close' } }],
      });
    }
  }, [presentAlert]);

  return (
    <Route
      path={ path }
      { ...rest }
      render={ (props) =>
        isAuthenticated() ? (
          <Component { ...props } />
        ) : (
          <Redirect to={ { pathname: '/login', state: { from: location } } } />
        )
      }
    />
  );
};

export default Guard;
