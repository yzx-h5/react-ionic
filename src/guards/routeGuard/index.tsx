import React from 'react';
import { Redirect, useLocation } from 'react-router-dom';
import { useIonAlert } from '@ionic/react';
import { usePermission } from '@/hooks/usePermission';
import { RouteGuardProps } from '../../types/RouteGuard';


const RouteGuard: React.FC<RouteGuardProps> = ({
  children,
  requiredPath,
  fallbackPath = '/dashboard/stats',
  showAlert = true,
  alertTitle = '访问被拒绝',
  alertMessage = '您没有权限访问此页面'
}) => {
  const location = useLocation();
  const [presentAlert] = useIonAlert();
  const { isAuthenticated, hasRoutePermission } = usePermission();

  
  const whitelistPaths = [
    '/dashboard/product-create',
    '/dashboard/product-edit',
    '/dashboard/product-detail',
    '/dashboard/product-audit-detail',
    '/dashboard/role-permission-assign',
  ];

  
  const pathToCheck = requiredPath || location.pathname;

  
  if (!isAuthenticated()) {
    return <Redirect to={ { pathname: '/login', state: { from: location } } } />;
  }

  
  const isWhitelisted = whitelistPaths.some(path => pathToCheck.includes(path));

  if (isWhitelisted) {
    return <>{ children }</>;
  }

  
  const hasPermission = hasRoutePermission(pathToCheck);

  if (!hasPermission) {
    console.warn('🚫 权限不足，拒绝访问:', pathToCheck);

    
    if (showAlert) {
      presentAlert({
        cssClass: 'error-alert',
        header: alertTitle,
        htmlAttributes: { 'aria-label': 'alert dialog' },
        message: alertMessage,
        buttons: [{ text: '确定', htmlAttributes: { 'aria-label': 'close' } }],
      });
    }

    
    return <Redirect to={ { pathname: fallbackPath, state: { from: location } } } />;
  }

  
  return <>{ children }</>;
};

export default RouteGuard; 