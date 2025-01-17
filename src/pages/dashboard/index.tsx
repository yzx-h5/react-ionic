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

import './index.scss';
import { useAlert } from '@/hooks/useAlert';
import { checkToken } from '@/api/login';
import AiDetail from './components/ai-detail';
import ApiAccess from './components/api-access';
import CollectProductList from './components/collect-product-list';
import MyProductList from './components/my-product-list';
import MapDetail from './components/map-detail';
import ProductDetail from './components/product-detail';
import ProductCreate from './components/product-create';
import ProductEdit from './components/product-edit';
import ProductList from './components/product-list';
import pdfDetail from './components/pdf-detail';
import Header from './components/header';
import RouterMenu from '@/components/router-menu';

const Dashboard: React.FC = () => {
  const { tokenCheckInterval } = useSelector((state: any) => state.config)
  const [showMenu, setShowMenu] = useState<boolean>(true);
  const { showAlert } = useAlert();
  const { path } = useRouteMatch();
  const location = useLocation();
  const nodeRef = useRef(null);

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
      const checkTokenValidity = async () => {
        try {
          await checkToken();
        } catch (ex) {
          clearInterval(intervalId);
          showAlert(get(ex, 'response.data.message', 'An unknown error occurred'));
        }
      };

      checkTokenValidity();
      const intervalId = setInterval(() => {
        checkTokenValidity();
      }, tokenCheckInterval * 1);

      return () => clearInterval(intervalId);
    }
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
                    <CacheRoute exact path={ `${path}/product-list` } component={ ProductList } />
                    <CacheRoute exact path={ `${path}/my-product-list` } component={ MyProductList } />
                    <CacheRoute exact path={ `${path}/collect-product-list` } component={ CollectProductList } />
                    <CacheRoute path={ `${path}/ai-detail` } component={ AiDetail } />
                    <CacheRoute path={ `${path}/pdf-detail` } component={ pdfDetail } />
                    <CacheRoute path={ `${path}/map-detail` } component={ MapDetail } />
                    <CSSTransition nodeRef={ nodeRef } key={ location.key } timeout={ 300 } classNames='fade'>
                      <Switch location={ location }>
                        <Route path={ `${path}/product-create` } component={ ProductCreate } />
                        <Route path={ `${path}/product-detail/:pid` } component={ ProductDetail } />,
                        <Route path={ `${path}/product-edit/:pid` } component={ ProductEdit } />
                        <Route path={ `${path}/access` } component={ ApiAccess } />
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
