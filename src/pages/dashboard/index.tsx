import { debounce, get } from 'lodash';
import React, { useEffect, useState, useRef } from 'react';
import { Switch, useRouteMatch, Route, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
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
import CacheRoute from 'react-router-cache-route';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import { interval, Subject, retry, timer } from 'rxjs';
import { takeUntil, switchMap } from 'rxjs/operators';

import './index.scss';
import config from '@/config';
import { useAlert } from '@/hooks/useAlert';
import { checkToken } from '@/api/login';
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
import pdfDetail from './components/pdf-detail';
import DashboardStats from './components/dashboard-stats';
import RouteManagement from './components/route-management';
import RoleManagement from './components/role-management';
import Header from './components/header';
import RouterMenu from '@/components/router-menu';

const Dashboard: React.FC = () => {
  const { tokenCheckInterval } = config;
  const [showMenu, setShowMenu] = useState<boolean>(true);
  const { showAlert } = useAlert();
  const { path } = useRouteMatch();
  const location = useLocation();
  const nodeRef = useRef(null);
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
            const errorMessage = get(ex, 'response.data.message', 'An unknown error occurred');
            showAlert(errorMessage);
            // 返回 false 表示检查失败，但继续流
            return false;
          }
        }),
        // 限制重试次数，避免无限重试
        retry({
          count: 3, // 最多重试3次
          delay: (error, retryCount) => {
            // 指数退避，但有最大重试次数限制
            return timer(Math.min(1000 * Math.pow(2, retryCount), 30000));
          }
        })
      );

      // 立即执行一次检查
      checkToken().catch((ex) => {
        const errorMessage = get(ex, 'response.data.message', 'An unknown error occurred');
        showAlert(errorMessage);
      });

      // 订阅 token 检查流
      const subscription = tokenCheck$.subscribe();

      // 清理函数
      return () => {
        destroy$.current.next();
        destroy$.current.complete();
        subscription.unsubscribe();
      };
    }
    // 移除showAlert依赖，避免无限循环
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokenCheckInterval]);

  return (
    <>
      <IonMenu menuId='first-menu' contentId='main-content'>
        <RouterMenu />
      </IonMenu>
      <IonPage id='main-content'>
        <IonHeader>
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
                  <TransitionGroup >
                    <CacheRoute exact path={ `${path}/stats` } component={ DashboardStats } />
                    <CacheRoute exact path={ `${path}/product-list` } component={ ProductList } />
                    <CacheRoute exact path={ `${path}/my-product-list` } component={ MyProductList } />
                    <CacheRoute exact path={ `${path}/collect-product-list` } component={ CollectProductList } />
                    <CacheRoute path={ `${path}/ai-detail` } component={ AiDetail } />
                    <CacheRoute path={ `${path}/pdf-detail` } component={ pdfDetail } />
                    <CacheRoute path={ `${path}/map-detail` } component={ MapDetail } />
                    <CacheRoute path={ `${path}/file-management` } component={ FileManagement } />
                    <CSSTransition nodeRef={ nodeRef } key={ location.key } timeout={ 300 } classNames='fade'>
                      <Switch location={ location }>
                        <Route path={ `${path}/product-create` } component={ ProductCreate } />
                        <Route path={ `${path}/product-detail/:pid` } component={ ProductDetail } />,
                        <Route path={ `${path}/product-edit/:pid` } component={ ProductEdit } />
                        <Route path={ `${path}/access` } component={ ApiAccess } />
                        <Route path={ `${path}/api` } component={ ApiManagement } />
                        <Route path={ `${path}/menu-management` } component={ RouteManagement } />
                        <Route path={ `${path}/role-management` } component={ RoleManagement } />
                      </Switch>
                    </CSSTransition>
                  </TransitionGroup>
                </IonRouterOutlet>
              </IonCol>
            </IonRow>
          </IonGrid>
        </IonContent>
      </IonPage>
    </>
  );
};

export default Dashboard;
