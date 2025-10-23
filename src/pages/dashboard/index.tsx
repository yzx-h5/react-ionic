import { debounce, get } from 'lodash';
import React, { useEffect, useState, useRef, Suspense, useMemo, useCallback, lazy } from 'react';
import { useRouteMatch, Route, useLocation, useHistory, Switch } from 'react-router-dom';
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
// 不使用 lazy 加载，直接导入以避免首次加载问题
import ProductDetail from './components/product-detail';
import ProductEdit from './components/product-edit';
import ProductCreate from './components/product-create';
import ProductAuditDetail from './components/product-audit-detail';
import RolePermissionAssign from './components/role-permission-assign';

// 预加载白名单组件，避免首次访问时的延迟
const preloadWhitelistComponents = () => {
  import('./components/product-detail');
  import('./components/product-edit');
  import('./components/product-create');
  import('./components/product-audit-detail');
  import('./components/role-permission-assign');
};

const Dashboard: React.FC = () => {
  console.log('🏠 Dashboard component rendered');
  
  const { tokenCheckInterval } = config;
  const [showMenu, setShowMenu] = useState<boolean>(true);
  const { showAlert } = useAlert();
  const { path } = useRouteMatch();
  const location = useLocation();
  const history = useHistory();
  const dispatch = useDispatch();
  const destroy$ = useRef(new Subject<void>());
  
  // 创建稳定的路由渲染函数
  const renderProductDetail = useCallback((props: any) => {
    const pid = props.match.params.pid;
    console.log('🎨 Rendering ProductDetail with pid:', pid);
    console.log('🎨 Route props:', props);
    console.log('🎨 Creating ProductDetail component...');
    const element = <ProductDetail key={pid} />;
    console.log('🎨 ProductDetail element created:', element);
    return element;
  }, []);
  
  const renderProductEdit = useCallback((props: any) => {
    console.log('🎨 Rendering ProductEdit with pid:', props.match.params.pid);
    return <ProductEdit key={props.match.params.pid} />;
  }, []);
  
  const renderProductAuditDetail = useCallback((props: any) => {
    console.log('🎨 Rendering ProductAuditDetail with pid:', props.match.params.pid);
    return <ProductAuditDetail key={props.match.params.pid} />;
  }, []);
  
  // 从 Redux 获取路由配置
  const routesFromStore = useSelector((state: any) => state.routes || []);
  const token = useSelector((state: any) => state.token);
  
  console.log('📍 Current location:', location.pathname);
  
  // 扁平化路由树，获取所有需要渲染的路由
  const flatRoutes = useMemo(() => {
    return flattenRoutes(routesFromStore);
  }, [routesFromStore]);

  // 为每个路由创建稳定的包装组件，避免重复渲染
  const wrappedRoutes = useMemo(() => {
    console.log('🔧 Creating wrapped routes, flatRoutes count:', flatRoutes.length);
    return flatRoutes.map((route: RouteConfig) => {
      const Component = getComponentByPath(route.componentPath);
      
      if (!Component) {
        console.warn(`未找到路径 ${route.componentPath} 对应的组件`);
        return null;
      }
      
      // 创建稳定的包装组件
      const WrappedComponent: React.FC = () => {
        console.log(`🎭 WrappedComponent rendering for path: ${route.path}`);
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

  // 检查是否正在加载路由数据
  const isRoutesLoading = token && (!routesFromStore || routesFromStore.length === 0);

  useEffect(() => {
    console.log('🎯 Dashboard mounted');
    
    const setDynamicHeight = () => {
      const height = window.innerHeight;
      document.documentElement.style.setProperty('--dynamic-height', `${height}px`);
    };
    const debouncedResizeHandler = debounce(setDynamicHeight, 300);
    setDynamicHeight();
    window.addEventListener('resize', debouncedResizeHandler);
    
    // 预加载白名单组件
    preloadWhitelistComponents();
    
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
                    {/* 使用单一的 CacheSwitch，避免嵌套 Switch 导致缓存失效 */}
                    <CacheSwitch location={ location }>
                      {/* 白名单路由：带参数的路由不缓存，放在前面确保优先匹配 */}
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
                        component={ProductCreate}
                      />
                      <Route 
                        exact
                        path={`${path}/product-audit-detail/:pid`} 
                        render={renderProductAuditDetail}
                      />
                      <Route 
                        exact
                        path={`${path}/role-permission-assign`} 
                        component={RolePermissionAssign}
                      />
                      
                      {/* 动态路由：使用稳定的路径作为 cacheKey */}
                      {wrappedRoutes.map((route: any) => {
                        if (!route) return null;
                        
                        // 根据是否需要缓存选择不同的路由组件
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
