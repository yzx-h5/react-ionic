import React from 'react';
import { useRouteMatch } from 'react-router-dom';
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

import ProductDetail from './components/product-detail';
import ProductEdit from './components/product-edit';
import ProductList from './components/product-list';
import Header from './components/header';
import RouterMenu from '@/components/router-menu';

import './index.scss';

const Dashboard: React.FC = () => {
  const { path } = useRouteMatch();

  return (
    <>
      <IonMenu menuId='first-menu' contentId='main-content'>
        <RouterMenu />
      </IonMenu>
      <IonPage id='main-content'>
        <IonHeader>
          <Header />
        </IonHeader>
        <IonContent>
          <IonGrid>
            <IonRow>
              <IonCol className='navigation-bar'>
                <RouterMenu handleClick={() => { menuController.close('first-menu') }} />
              </IonCol>
              <IonCol>
                <IonRouterOutlet animated={true}>
                  <CacheRoute exact path={path} component={ProductList} />
                  <CacheRoute path={`${path}/product-detail/:pid`} component={ProductDetail} />
                  <CacheRoute path={`${path}/product-edit/:pid`} component={ProductEdit} />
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
