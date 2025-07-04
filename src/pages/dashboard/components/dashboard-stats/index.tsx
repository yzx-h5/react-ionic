import React, { useEffect, useState } from 'react';
import {
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonHeader,
  IonToolbar,
  IonTitle
} from '@ionic/react';
import StatCard from './components/StatCard';
import LineChart from './components/LineChart';
import BarChart from './components/BarChart';
import './index.scss';

interface DashboardStatsProps {}

const DashboardStats: React.FC<DashboardStatsProps> = () => {
  // 统计卡片数据
  const [statsData, setStatsData] = useState({
    users: 12,
    apis: 89,
    files: 320,
    products: 33
  });

  // 动态折线图数据
  const [chartData, setChartData] = useState({
    dates: ['01-01', '01-02', '01-03', '01-04', '01-05', '01-06', '01-07'],
    users: [800, 932, 901, 934, 1290, 1330, 1250],
    apis: [45, 52, 61, 68, 75, 82, 89],
    products: [200, 280, 320, 380, 420, 450, 456]
  });

  // 生成随机变化的数据
  const generateRandomData = (baseArray: number[], variance: number = 50) => {
    return baseArray.map(value => {
      const change = (Math.random() - 0.5) * variance;
      return Math.max(0, Math.round(value + change));
    });
  };

  // 动态更新数据
  useEffect(() => {
    const interval = setInterval(() => {
      setChartData(prevData => ({
        ...prevData,
        users: generateRandomData(prevData.users, 200),
        apis: generateRandomData(prevData.apis, 30),
        products: generateRandomData(prevData.products, 150)
      }));

      // 同时更新统计卡片数据
      // setStatsData(prevStats => ({
      //   users: Math.max(1, prevStats.users + Math.round((Math.random() - 0.5) * 5)),
      //   apis: Math.max(1, prevStats.apis + Math.round((Math.random() - 0.5) * 3)),
      //   files: Math.max(1, prevStats.files + Math.round((Math.random() - 0.5) * 20)),
      //   products: Math.max(1, prevStats.products + Math.round((Math.random() - 0.5) * 2))
      // }));
    }, 3000); // 改为3秒更新一次，让动画更容易观察

    return () => clearInterval(interval);
  }, []);

  return (
    <IonContent className="dashboard-stats">
      {/* <IonHeader>
        <IonToolbar>
          <IonTitle>Dashboard</IonTitle>
        </IonToolbar>
      </IonHeader> */}
      
      <IonGrid>
        {/* 统计卡片行 */}
        <IonRow>
          <IonCol size="12" sizeMd="6" sizeLg="3">
            <StatCard
              title="用户数量"
              value={statsData.users}
              color="primary"
              icon="people"
              unit="人"
            />
          </IonCol>
          <IonCol size="12" sizeMd="6" sizeLg="3">
            <StatCard
              title="API数量"
              value={statsData.apis}
              color="secondary"
              icon="code-slash"
              unit="个"
            />
          </IonCol>
          <IonCol size="12" sizeMd="6" sizeLg="3">
            <StatCard
              title="文件数量"
              value={statsData.files}
              color="tertiary"
              icon="document-text"
              unit="个"
            />
          </IonCol>
          <IonCol size="12" sizeMd="6" sizeLg="3">
            <StatCard
              title="产品数量"
              value={statsData.products}
              color="success"
              icon="cube"
              unit="个"
            />
          </IonCol>
        </IonRow>

        {/* 图表行 */}
        <IonRow>
          <IonCol size="12">
            <IonCard>
              <IonCardContent>
                <LineChart data={chartData} />
              </IonCardContent>
            </IonCard>
          </IonCol>
        </IonRow>

        {/* 柱状图行 */}
        <IonRow>
          <IonCol size="12">
            <IonCard>
              <IonCardContent>
                <BarChart data={chartData} />
              </IonCardContent>
            </IonCard>
          </IonCol>
        </IonRow>
      </IonGrid>
    </IonContent>
  );
};

export default DashboardStats; 