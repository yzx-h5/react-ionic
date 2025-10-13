import { debounce, get } from 'lodash';
import React, { useEffect, useState, useRef } from 'react';
import { useRouteMatch, Route, useLocation, useHistory } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  IonCol,
  IonContent,
  IonHeader,
  IonPage,
  IonMenu,
  IonGrid,
  IonRow,
  IonRouterOutlet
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
import AiDetail from './components/ai-detail';
import ApiAccess from './components/api-access';
import ApiManagement from './components/api-management';
import FileManagement from './components/file-management';
import CollectProductList from './components/collect-product-list';
import MyProductList from './components/my-product-list';
import MapDetail from './components/map-detail';
import ProductDetail from './components/product-detail';
import ProductCreate from './components/product-create';
import ProductEdit from './components/product-edit';
import ProductList from './components/product-list';
import ProductAudit from './components/product-audit';
import ProductAuditDetail from './components/product-audit-detail';
import PdfDetail from './components/pdf-detail';
import DashboardStats from './components/dashboard-stats';
import RouteManagement from './components/route-management';
import RoleManagement from './components/role-management';
import ThreeGame from './components/three-game';
import LowCodeBuilder from './low-code-builder';
import Header from './components/header';
import RouterMenu from '@/components/router-menu';
import RouteGuard from '@/guards/routeGuard';

const Dashboard: React.FC = () => {
  const { tokenCheckInterval } = config;
  const [showMenu, setShowMenu] = useState<boolean>(true);
  const { showAlert } = useAlert();
  const { path } = useRouteMatch();
  const location = useLocation();
  const history = useHistory();
  const dispatch = useDispatch();
  const destroy$ = useRef(new Subject<void>());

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
                  <CacheSwitch location={ location }>
                    <CacheRoute exact path={ `${path}/stats` } cacheKey="dashboard-stats" render={ () => (
                      <RouteGuard requiredPath='/dashboard/stats'>
                        <DashboardStats />
                      </RouteGuard>
                    ) } />
                    <CacheRoute exact path={ `${path}/product-list` } cacheKey="product-list" render={ () => (
                      <RouteGuard requiredPath='/dashboard/product-list'>
                        <ProductList />
                      </RouteGuard>
                    ) } />
                    <CacheRoute exact path={ `${path}/my-product-list` } cacheKey="my-product-list" render={ () => (
                      <RouteGuard requiredPath='/dashboard/my-product-list'>
                        <MyProductList />
                      </RouteGuard>
                    ) } />
                    <CacheRoute exact path={ `${path}/collect-product-list` } cacheKey="collect-product-list" render={ () => (
                      <RouteGuard requiredPath='/dashboard/collect-product-list'>
                        <CollectProductList />
                      </RouteGuard>
                    ) } />
                    <CacheRoute path={ `${path}/ai-detail` } cacheKey="ai-detail" render={ () => (
                      <RouteGuard requiredPath='/dashboard/ai-detail'>
                        <AiDetail />
                      </RouteGuard>
                    ) } />
                    <CacheRoute path={ `${path}/pdf-detail` } cacheKey="pdf-detail" render={ () => (
                      <RouteGuard requiredPath='/dashboard/pdf-detail'>
                        <PdfDetail />
                      </RouteGuard>
                    ) } />
                    <CacheRoute path={ `${path}/map-detail` } cacheKey="map-detail" render={ () => (
                      <RouteGuard requiredPath='/dashboard/map-detail'>
                        <MapDetail />
                      </RouteGuard>
                    ) } />
                    <CacheRoute path={ `${path}/file-management` } cacheKey="file-management" render={ () => (
                      <RouteGuard requiredPath='/dashboard/file-management'>
                        <FileManagement />
                      </RouteGuard>
                    ) } />
                    <Route path={ `${path}/product-create` } render={ () => (
                      <RouteGuard requiredPath='/dashboard/product-create'>
                        <ProductCreate />
                      </RouteGuard>
                    ) } />
                    <Route path={ `${path}/product-detail/:pid` } render={ () => (
                      <RouteGuard requiredPath='/dashboard/product-detail'>
                        <ProductDetail />
                      </RouteGuard>
                    ) } />
                    <Route path={ `${path}/product-edit/:pid` } render={ () => (
                      <RouteGuard requiredPath='/dashboard/product-edit'>
                        <ProductEdit />
                      </RouteGuard>
                    ) } />
                    <Route path={ `${path}/access` } render={ () => (
                      <RouteGuard requiredPath='/dashboard/access'>
                        <ApiAccess />
                      </RouteGuard>
                    ) } />
                    <Route path={ `${path}/api` } render={ () => (
                      <RouteGuard requiredPath='/dashboard/api'>
                        <ApiManagement />
                      </RouteGuard>
                    ) } />
                    <Route path={ `${path}/menu-management` } render={ () => (
                      <RouteGuard requiredPath='/dashboard/menu-management'>
                        <RouteManagement />
                      </RouteGuard>
                    ) } />
                    <Route path={ `${path}/role-management` } render={ () => (
                      <RouteGuard requiredPath='/dashboard/role-management'>
                        <RoleManagement />
                      </RouteGuard>
                    ) } />
                    <CacheRoute exact path={ `${path}/three-game` } cacheKey="three-game" render={ () => (
                      <RouteGuard requiredPath='/dashboard/three-game'>
                        <ThreeGame />
                      </RouteGuard>
                    ) } />
                    <CacheRoute exact path={ `${path}/product-audit` } cacheKey="product-audit" render={ () => (
                      <RouteGuard requiredPath='/dashboard/product-audit'>
                        <ProductAudit />
                      </RouteGuard>
                    ) } />
                    <Route path={ `${path}/product-audit-detail/:pid` } render={ () => (
                      <RouteGuard requiredPath='/dashboard/product-audit-detail'>
                        <ProductAuditDetail />
                      </RouteGuard>
                    ) } />
                    <CacheRoute exact path={ `${path}/low-code-builder` } cacheKey="low-code-builder" render={ () => (
                      <RouteGuard requiredPath='/dashboard/low-code-builder'>
                        <LowCodeBuilder />
                      </RouteGuard>
                    ) } />
                  </CacheSwitch>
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
