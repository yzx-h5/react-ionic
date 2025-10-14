import { debounce, get } from 'lodash';
import React, { useEffect, useState, useRef, Suspense, useMemo, lazy } from 'react';
import { useRouteMatch, Route, useLocation, useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  IonCol,
  IonContent,
  IonHeader,
  IonPage,
  IonMenu,
  IonGrid,
  IonRow,
  IonRouterOutlet,
  IonSpinner
} from '@ionic/react';
import { menuController } from '@ionic/core/components';
import CacheRoute, { CacheSwitch } from 'react-router-cache-route';
import { interval, Subject, retry, timer } from 'rxjs';
import { takeUntil, switchMap } from 'rxjs/operators';

import './index.scss';
import config from '@/config';
import { useAlert } from '@/hooks/useAlert';
import { checkToken } from '@/api/login';
import { SETTOKEN, SETUSERINFO, SETROUTES } from '@/redux/type';
import { flattenRoutes, getComponentByPath, type RouteConfig } from '@/utils/routeComponentMap';
import Header from './components/header';
import RouterMenu from '@/components/router-menu';
import RouteGuard from '@/guards/routeGuard';

// 导入需要白名单的组件（带参数的路由）
const ProductDetail = lazy(() => import('./components/product-detail'));
const ProductEdit = lazy(() => import('./components/product-edit'));
const ProductCreate = lazy(() => import('./components/product-create'));
const ProductAuditDetail = lazy(() => import('./components/product-audit-detail'));
const RolePermissionAssign = lazy(() => import('./components/role-permission-assign'));

const Dashboard: React.FC = () => {
  const { tokenCheckInterval } = config;
  const [showMenu, setShowMenu] = useState<boolean>(true);
  const { showAlert } = useAlert();
  const { path } = useRouteMatch();
  const location = useLocation();
  const history = useHistory();
  const dispatch = useDispatch();
  const destroy$ = useRef(new Subject<void>());
  
  // 从 Redux 获取路由配置
  const routesFromStore = useSelector((state: any) => state.routes || []);
  
  // 扁平化路由树，获取所有需要渲染的路由
  const flatRoutes = useMemo(() => {
    return flattenRoutes(routesFromStore);
  }, [routesFromStore]);

  useEffect(() => {
    const setDynamicHeight = () => {
      const height = window.innerHeight;
      document.documentElement.style.setProperty('--dynamic-height', `${height}px`);
    };
    const debouncedResizeHandler = debounce(setDynamicHeight, 300);
    setDynamicHeight();
    window.addEventListener('resize', debouncedResizeHandler);
    return () => {
      window.removeEventListener('resize', debouncedResizeHandler);
    };
  }, []);

  useEffect(() => {
    if (tokenCheckInterval) {
      // 创建一个可观察的 token 检查流
      const tokenCheck$ = interval(tokenCheckInterval).pipe(
        takeUntil(destroy$.current),
        switchMap(async () => {
          try {
            await checkToken();
            return true; // 检查成功
          } catch (ex) {
            const statusCode = get(ex, 'response.status');
            const errorMessage = get(ex, 'response.data.message', 'An unknown error occurred');
            
            if (statusCode === 401 || statusCode === 403) {
              dispatch({ type: SETTOKEN, data: '' });
              dispatch({ type: SETUSERINFO, data: {} });
              dispatch({ type: SETROUTES, data: [] });
              showAlert('登录已过期，请重新登录');
              history.push('/');
              destroy$.current.next();
              destroy$.current.complete();
              
              return false;
            }
            
            showAlert(errorMessage);
            return false;
          }
        }),
        // 限制重试次数，避免无限重试
        retry({
          count: 3,
          delay: (error, retryCount) => {
            return timer(Math.min(1000 * Math.pow(2, retryCount), 30000));
          }
        })
      );

      // 立即执行一次检查
      checkToken().catch((ex) => {
        const statusCode = get(ex, 'response.status');
        const errorMessage = get(ex, 'response.data.message', 'An unknown error occurred');
        
        // 如果是401未授权或403禁止访问，说明token过期或无效
        if (statusCode === 401 || statusCode === 403) {
          dispatch({ type: SETTOKEN, data: '' });
          dispatch({ type: SETUSERINFO, data: {} });
          dispatch({ type: SETROUTES, data: [] });
          showAlert('登录已过期，请重新登录');
          history.push('/');
          return;
        }
        
        showAlert(errorMessage);
      });

      // 订阅 token 检查流
      const subscription = tokenCheck$.subscribe();
      return () => {
        destroy$.current.next();
        destroy$.current.complete();
        subscription.unsubscribe();
      };
    }
  }, [tokenCheckInterval]);

  return (
    <div className='dashboard-page'>
      <IonMenu menuId='first-menu' contentId='main-content'>
        <RouterMenu />
      </IonMenu>
      <IonPage id='main-content'>
        <IonHeader className='dashboard-header'>
          <Header showMenu={ showMenu } setShowMenu={ setShowMenu } />
        </IonHeader>
        <IonContent>
          <IonGrid>
            <IonRow>
              <IonCol className={ `${!showMenu && 'clone'} navigation-bar` }>
                <RouterMenu handleClick={ () => { menuController.close('first-menu'); } } />
              </IonCol>
              <IonCol>
                <IonRouterOutlet className='custom-background' animated={ true }>
                  <Suspense fallback={
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                      <IonSpinner name="crescent" />
                    </div>
                  }>
                    <CacheSwitch location={ location }>
                      {/* 白名单路由：带参数的路由，不需要权限检查 */}
                      <Route 
                        path={`${path}/product-detail/:pid`} 
                        render={() => (
                          <RouteGuard requiredPath='/dashboard/product-detail'>
                            <ProductDetail />
                          </RouteGuard>
                        )} 
                      />
                      <Route 
                        path={`${path}/product-edit/:pid`} 
                        render={() => (
                          <RouteGuard requiredPath='/dashboard/product-edit'>
                            <ProductEdit />
                          </RouteGuard>
                        )} 
                      />
                      <Route 
                        path={`${path}/product-create`} 
                        render={() => (
                          <RouteGuard requiredPath='/dashboard/product-create'>
                            <ProductCreate />
                          </RouteGuard>
                        )} 
                      />
                      <Route 
                        path={`${path}/product-audit-detail/:pid`} 
                        render={() => (
                          <RouteGuard requiredPath='/dashboard/product-audit-detail'>
                            <ProductAuditDetail />
                          </RouteGuard>
                        )} 
                      />
                      <Route 
                        path={`${path}/role-permission-assign`} 
                        render={() => (
                          <RouteGuard requiredPath='/dashboard/role-permission-assign'>
                            <RolePermissionAssign />
                          </RouteGuard>
                        )} 
                      />

                      {/* 动态路由：从数据库配置加载 */}
                      {flatRoutes.map((route: RouteConfig) => {
                        const Component = getComponentByPath(route.componentPath);
                        
                        // 如果找不到对应的组件，跳过该路由
                        if (!Component) {
                          console.warn(`未找到路径 ${route.componentPath} 对应的组件`);
                          return null;
                        }
                        
                        // 根据是否需要缓存选择不同的路由组件
                        if (route.cache) {
                          return (
                            <CacheRoute
                              key={route.id}
                              exact={route.exact}
                              path={route.path}
                              cacheKey={route.id}
                              render={() => (
                                <RouteGuard requiredPath={route.path}>
                                  <Component />
                                </RouteGuard>
                              )}
                            />
                          );
                        } else {
                          return (
                            <Route
                              key={route.id}
                              path={route.path}
                              render={() => (
                                <RouteGuard requiredPath={route.path}>
                                  <Component />
                                </RouteGuard>
                              )}
                            />
                          );
                        }
                      })}
                    </CacheSwitch>
                  </Suspense>
                </IonRouterOutlet>
              </IonCol>
            </IonRow>
          </IonGrid>
        </IonContent>
      </IonPage>
    </div>
  );
};

export default Dashboard;
