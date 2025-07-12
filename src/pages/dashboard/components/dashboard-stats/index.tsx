import React, { useEffect, useState } from 'react';
import {
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardContent,
} from '@ionic/react';
import StatCard from './components/StatCard';
import LineChart from './components/LineChart';
// import BarChart from './components/BarChart';
import { getStats } from '@/api/user';
import './index.scss';

interface DashboardStatsProps { }

const DashboardStats: React.FC<DashboardStatsProps> = () => {
  // 统计卡片数据
  const [statsData, setStatsData] = useState({
    users: 0,
    apis: 0,
    routes: 0,
    products: 0
  });

  // 编程语言热度数据
  const [chartData, setChartData] = useState({
    dates: ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06', '2024-07'],
    javascript: [28.5, 29.2, 30.1, 29.8, 30.5, 31.2, 31.8],
    python: [25.8, 26.1, 26.5, 27.2, 27.8, 28.3, 28.9],
    java: [18.2, 17.8, 17.5, 17.1, 16.8, 16.3, 15.9],
    typescript: [12.5, 13.2, 13.8, 14.5, 15.1, 15.8, 16.4],
    csharp: [8.9, 9.1, 9.3, 9.6, 9.8, 10.2, 10.5]
  });

  // 获取统计数据
  const fetchStats = async () => {
    try {
      const response = await getStats();
      if (response && response.statusCode === 200 && response.data) {
        setStatsData(response.data);
      }
    } catch (error) {
      console.error('获取统计数据失败:', error);
    }
  };

  // 生成随机变化的数据
  const generateRandomData = (baseArray: number[], variance: number = 2) => {
    return baseArray.map(value => {
      const change = (Math.random() - 0.5) * variance;
      return Math.max(0, Math.round((value + change) * 10) / 10);
    });
  };

  // 组件挂载时获取初始数据
  useEffect(() => {
    fetchStats();
  }, []);

  // 动态更新数据
  useEffect(() => {
    const interval = setInterval(() => {
      // 更新编程语言热度数据
      setChartData(prevData => ({
        ...prevData,
        javascript: generateRandomData(prevData.javascript, 3),
        python: generateRandomData(prevData.python, 2.5),
        java: generateRandomData(prevData.java, 2),
        typescript: generateRandomData(prevData.typescript, 2.5),
        csharp: generateRandomData(prevData.csharp, 1.5)
      }));

      // 重新获取统计数据
      fetchStats();
    }, 30000); // 30秒更新一次

    return () => clearInterval(interval);
  }, []);

  return (
    <IonContent className="dashboard-stats">
      <IonGrid>
        {/* 统计卡片行 */ }
        <IonRow>
          <IonCol size="12" sizeMd="6" sizeLg="3">
            <StatCard
              title="用户数量"
              value={ statsData.users }
              color="primary"
              icon="people"
              unit="人"
            />
          </IonCol>
          <IonCol size="12" sizeMd="6" sizeLg="3">
            <StatCard
              title="API数量"
              value={ statsData.apis }
              color="secondary"
              icon="code-slash"
              unit="个"
            />
          </IonCol>
          <IonCol size="12" sizeMd="6" sizeLg="3">
            <StatCard
              title="路由数量"
              value={ statsData.routes }
              color="tertiary"
              icon="document-text"
              unit="个"
            />
          </IonCol>
          <IonCol size="12" sizeMd="6" sizeLg="3">
            <StatCard
              title="产品数量"
              value={ statsData.products }
              color="success"
              icon="cube"
              unit="个"
            />
          </IonCol>
        </IonRow>

        {/* 图表行 */ }
        <IonRow>
          <IonCol size="12">
            <IonCard>
              <IonCardContent>
                <LineChart data={ chartData } />
              </IonCardContent>
            </IonCard>
          </IonCol>
        </IonRow>
      </IonGrid>
    </IonContent>
  );
};

export default DashboardStats; 