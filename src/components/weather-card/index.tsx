import React, { useState } from 'react';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonIcon,
  IonText,
  IonRow,
  IonCol,
  IonButton,
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSearchbar,
  IonList,
  IonItem,
  IonLabel,
  IonSpinner,
  IonButtons,
  IonBackButton
} from '@ionic/react';
import {
  sunnyOutline,
  cloudyOutline,
  rainyOutline,
  snowOutline,
  thermometerOutline,
  eyeOutline,
  navigateOutline,
  waterOutline,
  locationOutline,
  searchOutline
} from 'ionicons/icons';
import { CityInfo } from '@/utils/geolocation';
import './index.scss';

interface WeatherCardProps {
  weatherData?: {
    location: string;
    temperature: number;
    condition: string;
    icon: string;
    humidity: number;
    visibility: number;
    windSpeed: number;
    windDirection: string;
    updateTime: string;
  };
  loading?: boolean;
  error?: string;
  currentCity?: CityInfo;
  onCityChange?: (city: CityInfo) => void;
  onLocationRequest?: () => void;
  onCitySearch?: (query: string) => Promise<CityInfo[]>;
  searchResults?: CityInfo[];
  searchLoading?: boolean;
}

const WeatherCard: React.FC<WeatherCardProps> = ({
  weatherData,
  loading,
  error,
  currentCity,
  onCityChange,
  onLocationRequest,
  onCitySearch,
  searchResults = [],
  searchLoading = false
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [localSearchResults, setLocalSearchResults] = useState<CityInfo[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // 根据天气条件获取图标
  const getWeatherIcon = (condition: string) => {
    if (condition.includes('晴')) return sunnyOutline;
    if (condition.includes('云') || condition.includes('阴')) return cloudyOutline;
    if (condition.includes('雨')) return rainyOutline;
    if (condition.includes('雪')) return snowOutline;
    return sunnyOutline;
  };

  // 处理城市搜索
  const handleCitySearch = async (query: string) => {
    setSearchQuery(query);

    if (query.trim().length < 2) {
      setLocalSearchResults([]);
      return;
    }

    if (onCitySearch) {
      setIsSearching(true);
      try {
        const results = await onCitySearch(query);
        setLocalSearchResults(results);
      } catch (error) {
        console.error('搜索城市失败:', error);
        setLocalSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }
  };

  // 选择城市
  const handleCitySelect = (city: CityInfo) => {
    if (onCityChange) {
      onCityChange(city);
    }
    setIsModalOpen(false);
    setSearchQuery('');
    setLocalSearchResults([]);
  };

  // 获取当前位置
  const handleLocationRequest = () => {
    if (onLocationRequest) {
      onLocationRequest();
    }
    setIsModalOpen(false);
  };

  if (loading) {
    return (
      <IonCard className="weather-card">
        <IonCardHeader>
          <IonCardTitle>天气信息</IonCardTitle>
        </IonCardHeader>
        <IonCardContent>
          <div className="loading-content">
            <IonSpinner />
            <IonText>加载中...</IonText>
          </div>
        </IonCardContent>
      </IonCard>
    );
  }

  if (error) {
    return (
      <IonCard className="weather-card">
        <IonCardHeader>
          <IonCardTitle>天气信息</IonCardTitle>
        </IonCardHeader>
        <IonCardContent>
          <div className="error-content">
            <IonText color="danger">{ error }</IonText>
            <IonButton
              size="small"
              fill="clear"
              onClick={ () => setIsModalOpen(true) }
            >
              <IonIcon icon={ searchOutline } />
              选择城市
            </IonButton>
          </div>
        </IonCardContent>
      </IonCard>
    );
  }

  if (!weatherData) {
    return (
      <IonCard className="weather-card">
        <IonCardHeader>
          <IonCardTitle>天气信息</IonCardTitle>
        </IonCardHeader>
        <IonCardContent>
          <div className="no-data-content">
            <IonText>暂无天气数据</IonText>
            <IonButton
              size="small"
              fill="clear"
              onClick={ () => setIsModalOpen(true) }
            >
              <IonIcon icon={ searchOutline } />
              选择城市
            </IonButton>
          </div>
        </IonCardContent>
      </IonCard>
    );
  }

  return (
    <>
      <IonCard className="weather-card">
        <IonCardHeader>
          <IonCardTitle>
            <IonIcon icon={ getWeatherIcon(weatherData.condition) } />
            { weatherData.location } 天气
            <IonButton
              size="small"
              fill="clear"
              onClick={ () => setIsModalOpen(true) }
              className="city-selector-btn"
            >
              <IonIcon icon={ searchOutline } />
            </IonButton>
          </IonCardTitle>
        </IonCardHeader>
        <IonCardContent>
          <div className="weather-main">
            <div className="temperature">
              <IonText className="temp-value">{ weatherData.temperature }°C</IonText>
              <IonText className="condition">{ weatherData.condition }</IonText>
            </div>
          </div>

          <IonRow className="weather-details">
            <IonCol size="6">
              <div className="detail-item">
                <IonIcon icon={ waterOutline } />
                <IonText>湿度 { weatherData.humidity }%</IonText>
              </div>
            </IonCol>
            <IonCol size="6">
              <div className="detail-item">
                <IonIcon icon={ eyeOutline } />
                <IonText>能见度 { weatherData.visibility }km</IonText>
              </div>
            </IonCol>
            <IonCol size="6">
              <div className="detail-item">
                <IonIcon icon={ navigateOutline } />
                <IonText>风速 { weatherData.windSpeed }km/h</IonText>
              </div>
            </IonCol>
            <IonCol size="6">
              <div className="detail-item">
                <IonIcon icon={ thermometerOutline } />
                <IonText>{ weatherData.windDirection }</IonText>
              </div>
            </IonCol>
          </IonRow>

          <div className="update-time">
            <IonText color="medium">
              更新时间: { weatherData.updateTime }
            </IonText>
          </div>
        </IonCardContent>
      </IonCard>

      {/* 城市选择模态框 */ }
      <IonModal
        className='city-modal'
        isOpen={ isModalOpen }
        onDidDismiss={ () => setIsModalOpen(false) }
      >
        <IonContent className='ion-padding'>
          <div className='city-input-box'>
            <h2>选择城市</h2>

            {/* 定位按钮 */ }
            <IonButton
              expand="block"
              onClick={ handleLocationRequest }
              className="orange-btn mg-t-10"
            >
              <IonIcon icon={ locationOutline } slot="start" />
              获取当前位置
            </IonButton>

            {/* 搜索栏 */ }
            <IonSearchbar
              value={ searchQuery }
              onIonInput={ (e) => handleCitySearch(e.detail.value!) }
              placeholder="搜索城市..."
              showClearButton="focus"
              className="city-searchbar"
            />

            {/* 搜索加载状态 */ }
            { (isSearching || searchLoading) && (
              <div className="search-loading">
                <IonSpinner />
                <IonText>搜索中...</IonText>
              </div>
            ) }

            {/* 搜索结果 */ }
            { localSearchResults.length > 0 && (
              <>
                <h3 className="section-title">搜索结果</h3>
                <div className="city-list">
                  { localSearchResults.map((city) => (
                    <div
                      key={ city.id }
                      className="city-item"
                      onClick={ () => handleCitySelect(city) }
                    >
                      <div className="city-name">{ city.name }</div>
                      <div className="city-info">{ city.province }, { city.country }</div>
                    </div>
                  )) }
                </div>
              </>
            ) }

            {/* 搜索无结果 */ }
            { searchQuery.trim().length > 0 &&
              !isSearching &&
              !searchLoading &&
              localSearchResults.length === 0 && (
                <div className="empty-state">
                  <IonIcon icon={ searchOutline } />
                  <div>未找到相关城市</div>
                  <small>请尝试其他关键词</small>
                </div>
              ) }

            {/* 热门城市 */ }
            { searchQuery.trim().length === 0 && (
              <>
                <h3 className="section-title">热门城市</h3>
                <div className="city-list">
                  { [
                    { name: '北京', id: '101010100', country: '中国', province: '北京', lat: '39.90', lon: '116.40' },
                    { name: '上海', id: '101020100', country: '中国', province: '上海', lat: '31.23', lon: '121.47' },
                    { name: '广州', id: '101280101', country: '中国', province: '广东', lat: '23.13', lon: '113.26' },
                    { name: '深圳', id: '101280601', country: '中国', province: '广东', lat: '22.55', lon: '114.07' },
                    { name: '杭州', id: '101210101', country: '中国', province: '浙江', lat: '30.27', lon: '120.15' },
                    { name: '成都', id: '101270101', country: '中国', province: '四川', lat: '30.67', lon: '104.07' },
                    { name: '重庆', id: '101040100', country: '中国', province: '重庆', lat: '29.57', lon: '106.55' },
                    { name: '西安', id: '101110101', country: '中国', province: '陕西', lat: '34.27', lon: '108.93' },
                    { name: '南京', id: '101190101', country: '中国', province: '江苏', lat: '32.05', lon: '118.78' },
                    { name: '武汉', id: '101200101', country: '中国', province: '湖北', lat: '30.58', lon: '114.27' },
                    { name: '天津', id: '101030100', country: '中国', province: '天津', lat: '39.13', lon: '117.20' },
                    { name: '苏州', id: '101190401', country: '中国', province: '江苏', lat: '31.32', lon: '120.62' }
                  ].map((city) => (
                    <div
                      key={ city.id }
                      className="city-item"
                      onClick={ () => handleCitySelect(city) }
                    >
                      <div className="city-name">{ city.name }</div>
                      <div className="city-info">{ city.province }, { city.country }</div>
                    </div>
                  )) }
                </div>
              </>
            ) }

            {/* 关闭按钮 */ }
            <IonButton
              expand="block"
              fill="clear"
              onClick={ () => setIsModalOpen(false) }
              className="white-btn mg-t-10"
            >
              关闭
            </IonButton>
          </div>
        </IonContent>
      </IonModal>
    </>
  );
};

export default WeatherCard; 