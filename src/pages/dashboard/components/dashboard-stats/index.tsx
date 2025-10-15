import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import {
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonSkeletonText,
  IonCard,
  IonCardContent,
} from '@ionic/react';
import StatCard from '@/components/stat-card';
import WeatherCard from '@/components/weather-card';
import WeatherHourlyChart from '@/components/weather-hourly-chart';
import Carousel from '@/components/carousel';
import { CarouselItem } from '@/types/Carousel';
// import CalendarCard from '@/components/calendar-card';
import { getStats } from '@/api/user';
import { getCurrentWeather, getWeatherByCity, getWeatherByLocation, searchCity } from '@/api/weather';
import {
  getCompleteLocationInfo,
  getCityPreference,
  saveCityPreference,
  CityInfo,
  LocationInfo
} from '@/utils/geolocation';
import { getCardRoute } from '@/utils/routeUtils';
import { UserRoute } from '@/types/Permission';
import './index.scss';

interface DashboardStatsProps { }

const DashboardStats: React.FC<DashboardStatsProps> = () => {
  const history = useHistory();
  const { t } = useTranslation();

  // 从 Redux 获取路由数据
  const routes = useSelector((state: any) => state.routes as UserRoute[]);

  // 响应式高度状态
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // 统计卡片数据
  const [statsData, setStatsData] = useState({
    totalUsers: 0,
    totalApis: 0,
    totalMenuItems: 0,
    totalProducts: 0
  });
  const [statsLoading, setStatsLoading] = useState(true);

  // 轮播图数据
  const carouselItems: CarouselItem[] = [
    {
      imageUrl: '/image/case5.jpeg',
      link: 'https://www.docker.com/',
      title: '',
      description: ''
    },
    {
      imageUrl: '/image/case6.jpeg',
      link: 'https://docs.nestjs.com/',
      title: '',
      description: ''
    }
  ];

  // 天气数据
  const [weatherData, setWeatherData] = useState<any>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string>('');

  // 城市和位置数据
  const [currentCity, setCurrentCity] = useState<CityInfo | null>(null);
  const [locationInfo, setLocationInfo] = useState<LocationInfo | null>(null);
  const [usingLocation, setUsingLocation] = useState(false);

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

  // 获取天气数据
  const fetchWeather = async (city?: CityInfo, location?: LocationInfo) => {
    try {
      setWeatherLoading(true);
      setWeatherError('');

      let response;
      let locationName = '未知城市';

      if (city) {
        // 使用指定城市获取天气
        response = await getWeatherByCity(city);
        locationName = city.name;
      } else if (location) {
        // 使用地理位置获取天气
        response = await getWeatherByLocation(location.latitude, location.longitude);
        locationName = location.city;
      } else if (currentCity) {
        // 使用当前选择的城市
        response = await getWeatherByCity(currentCity);
        locationName = currentCity.name;
      } else {
        // 使用默认位置
        response = await getCurrentWeather();
        locationName = '深圳';
      }

      if (response && response.code === '200' && response.now) {
        // 和风天气API数据格式转换
        const weatherInfo = {
          location: locationName,
          temperature: parseInt(response.now.temp),
          condition: response.now.text,
          icon: response.now.icon,
          humidity: parseInt(response.now.humidity),
          visibility: parseInt(response.now.vis),
          windSpeed: parseInt(response.now.windSpeed),
          windDirection: response.now.windDir,
          updateTime: new Date(response.updateTime).toLocaleString('zh-CN'),
          cloud: parseInt(response.now.cloud),
          dew: parseInt(response.now.dew),
          precip: parseInt(response.now.precip),
          feelsLike: parseInt(response.now.feelsLike),
          pressure: parseInt(response.now.pressure),
          uvIndex: parseInt(response.now.uvIndex)
        };
        setWeatherData(weatherInfo);
      }
    } catch (error) {
      console.error('获取天气数据失败:', error);
      setWeatherError('获取天气数据失败，请稍后重试');
    } finally {
      setWeatherLoading(false);
    }
  };



  // 处理城市选择
  const handleCityChange = (city: CityInfo) => {
    setCurrentCity(city);
    setUsingLocation(false);
    saveCityPreference(city);
    fetchWeather(city);
  };

  // 处理地理位置请求
  const handleLocationRequest = async () => {
    try {
      setWeatherLoading(true);
      setWeatherError('');

      const location = await getCompleteLocationInfo();
      setLocationInfo(location);
      setUsingLocation(true);

      // 清除城市偏好，使用地理位置
      setCurrentCity(null);

      await fetchWeather(undefined, location);
    } catch (error) {
      console.error('获取地理位置失败:', error);
      setWeatherError('获取地理位置失败，请手动选择城市');
    } finally {
      setWeatherLoading(false);
    }
  };

  // 初始化城市和位置
  const initializeCityAndLocation = async () => {
    // 首先检查是否有保存的城市偏好
    const savedCity = getCityPreference();
    if (savedCity) {
      setCurrentCity(savedCity);
      await fetchWeather(savedCity);
      return;
    }

    // 如果没有保存的城市偏好，尝试获取地理位置
    try {
      const location = await getCompleteLocationInfo();
      setLocationInfo(location);
      setUsingLocation(true);
      await fetchWeather(undefined, location);
    } catch (error) {
      console.error('获取地理位置失败，使用默认城市:', error);
      // 使用默认城市（深圳）
      const defaultCity: CityInfo = {
        name: '深圳',
        id: '101280601',
        country: '中国',
        province: '广东',
        lat: '22.54',
        lon: '114.06'
      };
      setCurrentCity(defaultCity);
      await fetchWeather(defaultCity);
    }
  };

  // 监听窗口大小变化
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 组件挂载时获取初始数据
  useEffect(() => {
    fetchStats();
    initializeCityAndLocation();
  }, []);

  // 使用useCallback确保函数引用稳定
  const updateWeatherDataCallback = useCallback(async () => {
    if (usingLocation && locationInfo) {
      await fetchWeather(undefined, locationInfo);
    } else if (currentCity) {
      await fetchWeather(currentCity);
    } else {
      await fetchWeather();
    }
  }, [usingLocation, locationInfo, currentCity]);

  // 动态更新数据
  useEffect(() => {
    const interval = setInterval(() => {
      // 重新获取统计数据
      fetchStats();

      // 重新获取天气数据
      updateWeatherDataCallback();
    }, 360000); // 360秒更新一次

    return () => clearInterval(interval);
  }, [updateWeatherDataCallback]);

  // 使用 useMemo 缓存动态路由计算结果
  // 返回 null 表示用户没有该权限，卡片将被禁用
  const cardRoutes = useMemo(() => {
    if (!routes || routes.length === 0) {
      // 如果路由数据还未加载，返回 null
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

  // 卡片点击处理函数
  const handleCardClick = (route: string) => {
    history.push(route);
  };

  // 骨架屏卡片组件
  const SkeletonCard = () => (
    <IonCard className="skeleton-card">
      <IonCardContent>
        <div className="stat-card-content">
          <div className="stat-icon">
            <IonSkeletonText animated style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
          </div>
          <div className="stat-info">
            <div className="stat-value">
              <IonSkeletonText animated style={{ width: '60px', height: '28px' }} />
            </div>
            <IonSkeletonText animated style={{ width: '80px', height: '13px', marginTop: '6px' }} />
          </div>
        </div>
      </IonCardContent>
    </IonCard>
  );

  return (
    <IonContent className='dashboard-stats' scrollEvents={true}>
      <IonGrid>
        {/* 轮播图行 */}
        <IonRow>
          <IonCol size='12' sizeMd='12' sizeLg='8'>
            <IonRow>
              <IonCol>
                <Carousel
                  items={carouselItems}
                  autoPlay={true}
                  autoPlayInterval={4000}
                  showDots={true}
                  showArrows={true}
                  height={isMobile ? '100px' : '185px'}
                />
              </IonCol>
            </IonRow>
            <IonRow>
            </IonRow>
          </IonCol>
          <IonCol size='12' sizeMd='12' sizeLg='4'>
            <IonRow>
              <IonCol size='6' sizeMd='6' sizeLg='6'>
                {statsLoading ? (
                  <SkeletonCard />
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
              <IonCol size='6' sizeMd='6' sizeLg='6'>
                {statsLoading ? (
                  <SkeletonCard />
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
            </IonRow>
            <IonRow>
              <IonCol size='6' sizeMd='6' sizeLg='6'>
                {statsLoading ? (
                  <SkeletonCard />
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
              <IonCol size='6' sizeMd='6' sizeLg='6'>
                {statsLoading ? (
                  <SkeletonCard />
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
        {/* 天气和日历左侧堆叠，右侧逐小时天气 */}
        <IonRow className='weather-calendar-row'>
          <IonCol size='12' sizeLg='4'>
            <WeatherCard
              weatherData={weatherData}
              loading={weatherLoading}
              error={weatherError}
              currentCity={currentCity || undefined}
              userLocation={usingLocation && locationInfo ? {
                latitude: locationInfo.latitude,
                longitude: locationInfo.longitude
              } : undefined}
              onCityChange={handleCityChange}
              onLocationRequest={handleLocationRequest}
            />

          </IonCol>
          <IonCol size='12' sizeLg='8'>
            <WeatherHourlyChart
              currentCity={currentCity || undefined}
              userLocation={usingLocation && locationInfo ? {
                latitude: locationInfo.latitude,
                longitude: locationInfo.longitude
              } : undefined}
            />
          </IonCol>
        </IonRow>
      </IonGrid>
    </IonContent>
  );
};

export default DashboardStats; 