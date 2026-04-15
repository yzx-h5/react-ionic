import { debounce, get } from 'lodash';
import React, { useEffect, useState, useRef, Suspense, useMemo, useCallback } from 'react';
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

// 懒加载白名单组件
const ProductDetail = React.lazy(() => import('./components/product-detail'));
const ProductEdit = React.lazy(() => import('./components/product-edit'));
const ProductCreate = React.lazy(() => import('./components/product-create'));
const ProductAuditDetail = React.lazy(() => import('./components/product-audit-detail'));
const RolePermissionAssign = React.lazy(() => import('./components/role-permission-assign'));
const ArticleDetail = React.lazy(() => import('./components/article-detail'));

const Dashboard: React.FC = () => {
  const { tokenCheckInterval } = config;
  const [showMenu, setShowMenu] = useState<boolean>(true);
  const { showAlert } = useAlert();
  const { path } = useRouteMatch();
  const location = useLocation();
  const history = useHistory();
  const dispatch = useDispatch();
  const destroy$ = useRef(new Subject<void>());

  const renderProductDetail = useCallback((props: any) => {
    const pid = props.match.params.pid;
    return (
      <React.Suspense fallback={<IonSpinner name="crescent" />}>
        <ProductDetail key={pid} />
      </React.Suspense>
    );
  }, []);

  const renderProductEdit = useCallback((props: any) => {
    return (
      <React.Suspense fallback={<IonSpinner name="crescent" />}>
        <ProductEdit key={props.match.params.pid} />
      </React.Suspense>
    );
  }, []);

  const renderProductAuditDetail = useCallback((props: any) => {
    return (
      <React.Suspense fallback={<IonSpinner name="crescent" />}>
        <ProductAuditDetail key={props.match.params.pid} />
      </React.Suspense>
    );
  }, []);
  
  
  const routesFromStore = useSelector((state: any) => state.routes || []);
  const token = useSelector((state: any) => state.token);
  
  
  const flatRoutes = useMemo(() => {
    return flattenRoutes(routesFromStore);
  }, [routesFromStore]);

  const wrappedRoutes = useMemo(() => {
    return flatRoutes.map((route: RouteConfig) => {
      const Component = getComponentByPath(route.componentPath);
      
      if (!Component) {
        return null;
      }
      const WrappedComponent: React.FC = () => {
        return (
          <RouteGuard requiredPath={route.path}>
            <Component />
          </RouteGuard>
        );
      };
      
      return {
        ...route,
        WrappedComponent
      };
    }).filter(Boolean);
  }, [flatRoutes]);

  
  const initSafeArea = useCallback(() => {
    const isIPhone = /iPhone/i.test(navigator.userAgent);
    if (isIPhone) {
      document.documentElement.style.setProperty('--safe-area-inset-top', '30px');
    }
  }, []);

  useEffect(() => {
    
    initSafeArea();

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
  }, [initSafeArea]);

  useEffect(() => {
    const isDetailLike =
      location.pathname.startsWith(`${path}/product-detail/`) ||
      location.pathname.startsWith(`${path}/product-edit/`) ||
      location.pathname.startsWith(`${path}/product-audit-detail/`) ||
      location.pathname.startsWith(`${path}/article-detail/`);
    if (isDetailLike) {
      setShowMenu(false);
    } else {
      setShowMenu(true);
    }
  }, [location.pathname, path]);

  useEffect(() => {
    if (tokenCheckInterval) {
      const tokenCheck$ = interval(tokenCheckInterval).pipe(
        takeUntil(destroy$.current),
        switchMap(async () => {
          try {
            await checkToken();
            return true;
          } catch (ex) {
            const statusCode = get(ex, 'response.status');
            const errorMessage = get(ex, 'response.data.message', 'An unknown error occurred');
            
            if (statusCode === 401 || statusCode === 403) {
              dispatch({ type: SETTOKEN, data: '' });
              dispatch({ type: SETUSERINFO, data: {} });
              dispatch({ type: SETROUTES, data: [] });
              showAlert('登录已过期，请重新登录');
              history.push('/login');
              destroy$.current.next();
              destroy$.current.complete();
              return false;
            }
            
            showAlert(errorMessage);
            return false;
          }
        }),
        retry({
          count: 3,
          delay: (error, retryCount) => {
            return timer(Math.min(1000 * Math.pow(2, retryCount), 30000));
          }
        })
      );

      
      checkToken().catch((ex) => {
        const statusCode = get(ex, 'response.status');
        const errorMessage = get(ex, 'response.data.message', 'An unknown error occurred');
        if (statusCode === 401 || statusCode === 403) {
          dispatch({ type: SETTOKEN, data: '' });
          dispatch({ type: SETUSERINFO, data: {} });
          dispatch({ type: SETROUTES, data: [] });
          showAlert('登录已过期，请重新登录');
          history.push('/login');
          return;
        }
        
        showAlert(errorMessage);
      });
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
                      <Route 
                        exact
                        path={`${path}/product-detail/:pid`} 
                        render={renderProductDetail}
                      />
                      <Route 
                        exact
                        path={`${path}/product-edit/:pid`} 
                        render={renderProductEdit}
                      />
                      <Route
                        exact
                        path={`${path}/product-create`}
                        render={() => (
                          <React.Suspense fallback={<IonSpinner name="crescent" />}>
                            <ProductCreate />
                          </React.Suspense>
                        )}
                      />
                      <Route
                        exact
                        path={`${path}/product-audit-detail/:pid`}
                        render={renderProductAuditDetail}
                      />
                      <Route
                        exact
                        path={`${path}/role-permission-assign`}
                        render={() => (
                          <React.Suspense fallback={<IonSpinner name="crescent" />}>
                            <RolePermissionAssign />
                          </React.Suspense>
                        )}
                      />
                      <Route
                        exact
                        path={`${path}/article-detail/:id`}
                        render={() => (
                          <React.Suspense fallback={<IonSpinner name="crescent" />}>
                            <ArticleDetail />
                          </React.Suspense>
                        )}
                      />
                      
                      {wrappedRoutes.map((route: any) => {
                        if (!route) return null;
                        if (route.cache) {
                          return (
                            <CacheRoute
                              key={route.path}
                              exact
                              path={route.path}
                              cacheKey={route.path}
                              component={route.WrappedComponent}
                            />
                          );
                        } else {
                          return (
                            <Route
                              key={route.path}
                              exact
                              path={route.path}
                              component={route.WrappedComponent}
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
