import React, { useEffect, useState, useMemo } from 'react';
import { useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import {
  IonContent,
  IonGrid,
  IonRow,
  IonCol
} from '@ionic/react';
import StatCard from '@/components/stat-card';
import { getStats } from '@/api/user';
import { getCardRoute } from '@/utils/routeUtils';
import { UserRoute } from '@/types/Permission';
import DashboardStatCardSkeleton from './components/DashboardStatCard';
import './index.scss';

interface DashboardStatsProps { }

const DashboardStats: React.FC<DashboardStatsProps> = () => {
  const history = useHistory();
  const { t } = useTranslation();
  const routes = useSelector((state: any) => state.routes as UserRoute[]);

  // 统计卡片数据
  const [statsData, setStatsData] = useState({
    totalUsers: 0,
    totalApis: 0,
    totalMenuItems: 0,
    totalProducts: 0
  });
  const [statsLoading, setStatsLoading] = useState(true);

  // 获取统计数据
  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const response = await getStats();
      if (response && response.statusCode === 200 && response.data) {
        setStatsData(response.data);
      }
    } catch (error) {
      console.error(t('dashboard.fetchDataFailed'), error);
    } finally {
      setStatsLoading(false);
    }
  };

  // 组件挂载时获取初始数据
  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchStats();
    }, 360000);

    return () => clearInterval(interval);
  }, []);
  const cardRoutes = useMemo(() => {
    if (!routes || routes.length === 0) {
      return {
        users: null,
        api: null,
        routes: null,
        products: null
      };
    }

    return {
      users: getCardRoute(routes, 'users'),
      api: getCardRoute(routes, 'api'),
      routes: getCardRoute(routes, 'routes'),
      products: getCardRoute(routes, 'products')
    };
  }, [routes]);

  const handleCardClick = (route: string) => {
    history.push(route);
  };

  return (
    <IonContent className='dashboard-stats' scrollEvents={true}>
      <IonGrid>
        <IonRow>
          <IonCol size='12' sizeMd='12' sizeLg='12'>
            <IonRow>
              <IonCol size='6' sizeMd='6' sizeLg='3'>
                {statsLoading ? (
                  <DashboardStatCardSkeleton />
                ) : (
                  <StatCard
                    title={t('dashboard.users')}
                    value={statsData.totalUsers}
                    color='primary'
                    icon='people'
                    unit={t('dashboard.person')}
                    onClick={cardRoutes.users ? () => handleCardClick(cardRoutes.users!) : undefined}
                    disabled={!cardRoutes.users}
                  />
                )}
              </IonCol>
              <IonCol size='6' sizeMd='6' sizeLg='3'>
                {statsLoading ? (
                  <DashboardStatCardSkeleton />
                ) : (
                  <StatCard
                    title={t('dashboard.api')}
                    value={statsData.totalApis}
                    color='secondary'
                    icon='code-slash'
                    unit={t('dashboard.item')}
                    onClick={cardRoutes.api ? () => handleCardClick(cardRoutes.api!) : undefined}
                    disabled={!cardRoutes.api}
                  />
                )}
              </IonCol>
              <IonCol size='6' sizeMd='6' sizeLg='3'>
                {statsLoading ? (
                  <DashboardStatCardSkeleton />
                ) : (
                  <StatCard
                    title={t('dashboard.routes')}
                    value={statsData.totalMenuItems}
                    color='tertiary'
                    icon='map'
                    unit={t('dashboard.item')}
                    onClick={cardRoutes.routes ? () => handleCardClick(cardRoutes.routes!) : undefined}
                    disabled={!cardRoutes.routes}
                  />
                )}
              </IonCol>
              <IonCol size='6' sizeMd='6' sizeLg='3'>
                {statsLoading ? (
                  <DashboardStatCardSkeleton />
                ) : (
                  <StatCard
                    title={t('dashboard.products')}
                    value={statsData.totalProducts}
                    color='success'
                    icon='storefront'
                    unit={t('dashboard.item')}
                    onClick={cardRoutes.products ? () => handleCardClick(cardRoutes.products!) : undefined}
                    disabled={!cardRoutes.products}
                  />
                )}
              </IonCol>
            </IonRow>
          </IonCol>
        </IonRow>
      </IonGrid>
    </IonContent>
  );
};

export default DashboardStats; 