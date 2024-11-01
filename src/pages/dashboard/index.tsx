import React, { useState } from 'react';
import { useRouteMatch, Route, useLocation } from 'react-router-dom';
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

import ProductDetail from './components/product-detail';
import ProductCreate from './components/product-create';
import ProductEdit from './components/product-edit';
import ProductList from './components/product-list';
import MyProductList from './components/my-product-list';
import CollectProductList from './components/collect-product-list';
import AiDetail from './components/ai-detail';
import ApiAccess from './components/api-access';
import Header from './components/header';
import RouterMenu from '@/components/router-menu';

import './index.scss';

const Dashboard: React.FC = () => {
  const [showMenu, setShowMenu] = useState<boolean>(true);
  const { path } = useRouteMatch();
  const location = useLocation();
  return (
    <>
      <IonMenu menuId='first-menu' contentId='main-content'>
        <RouterMenu />
      </IonMenu>
      <IonPage id='main-content'>
        <IonHeader>
          <Header showMenu={showMenu} setShowMenu={setShowMenu} />
        </IonHeader>
        <IonContent>
          <IonGrid>
            <IonRow>
              <IonCol className={`${!showMenu && 'clone'} navigation-bar`}>
                <RouterMenu handleClick={() => { menuController.close('first-menu'); }} />
              </IonCol>
              <IonCol>
                <IonRouterOutlet animated={true}>
                  <TransitionGroup>
                    <CSSTransition timeout={300} classNames='fade'>
                      <CacheRoute exact path={`${path}/product-list`} component={ProductList} />
                    </CSSTransition>
                    <CSSTransition timeout={300} classNames='fade'>
                      <CacheRoute exact path={`${path}/my-product-list`} component={MyProductList} />
                    </CSSTransition>
                    <CSSTransition timeout={300} classNames='fade'>
                      <CacheRoute exact path={`${path}/collect-product-list`} component={CollectProductList} />
                    </CSSTransition>
                    <CSSTransition timeout={300} classNames='fade'>
                      <CacheRoute path={`${path}/ai-detail`} component={AiDetail} />
                    </CSSTransition>
                    <CSSTransition timeout={300} classNames='fade'>
                      <Route path={`${path}/product-create`} component={ProductCreate} />
                    </CSSTransition>
                    <CSSTransition  key={location.key} timeout={300} classNames='fade'>
                      <Route path={`${path}/product-detail/:pid`} component={ProductDetail} />
                    </CSSTransition>
                    <CSSTransition timeout={300} classNames='fade'>
                      <Route path={`${path}/product-edit/:pid`} component={ProductEdit} />
                    </CSSTransition>
                    <CSSTransition timeout={300} classNames='fade'>
                      <Route path={`${path}/access`} component={ApiAccess} />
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
