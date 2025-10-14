import React from 'react';
import { Redirect, useLocation } from 'react-router-dom';
import { useIonAlert } from '@ionic/react';
import { usePermission } from '@/hooks/usePermission';
import { RouteGuardProps } from '../../types/RouteGuard';

/**
 * 路由权限守卫组件
 * 用于保护特定的路由或组件，检查用户是否有访问权限
 */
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

  // 不需要权限检查的路径白名单
  const whitelistPaths = [
    '/dashboard/product-create',
    '/dashboard/product-edit',
    '/dashboard/product-detail',
    '/dashboard/product-audit-detail',
    '/dashboard/role-permission-assign',
  ];

  // 确定要检查的路径
  const pathToCheck = requiredPath || location.pathname;

  // 检查用户是否已登录
  if (!isAuthenticated()) {
    return <Redirect to={ { pathname: '/', state: { from: location } } } />;
  }

  // 优先检查路径是否在白名单中，如果是则跳过权限检查
  const isWhitelisted = whitelistPaths.some(path => pathToCheck.includes(path));

  if (isWhitelisted) {
    console.log('✅ 白名单路径，跳过权限检查:', pathToCheck);
    // 立即渲染子组件，不进行任何延迟
    return <>{ children }</>;
  }

  // 检查用户是否有权限访问路径
  const hasPermission = hasRoutePermission(pathToCheck);

  if (!hasPermission) {
    console.warn('🚫 权限不足，拒绝访问:', pathToCheck);

    // 显示权限不足提示
    if (showAlert) {
      presentAlert({
        cssClass: 'error-alert',
        header: alertTitle,
        htmlAttributes: { 'aria-label': 'alert dialog' },
        message: alertMessage,
        buttons: [{ text: '确定', htmlAttributes: { 'aria-label': 'close' } }],
      });
    }

    // 重定向到fallback路径
    return <Redirect to={ { pathname: fallbackPath, state: { from: location } } } />;
  }

  // 用户有权限，渲染子组件
  return <>{ children }</>;
};

export default RouteGuard; 