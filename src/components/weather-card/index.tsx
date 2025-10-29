import React, { useState, useCallback, useRef, useEffect } from 'react';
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
  IonContent,
  IonSearchbar,
  IonSpinner,
} from '@ionic/react';
import {
  eyeOutline,
  navigateOutline,
  waterOutline,
  locationOutline,
  searchOutline,
  compassOutline,
  speedometerOutline,
  rainyOutline,
} from 'ionicons/icons';
import { useTranslation } from 'react-i18next';
import { CityInfo, LocationInfo } from '@/types/Geolocation';
import { initializeCityDatabase, searchCities } from '@/utils/cityDatabase';
import { getCurrentWeather, getWeatherByCity, getWeatherByLocation } from '@/api/weather';
import {
  getCompleteLocationInfo,
  getCityPreference,
  saveCityPreference
} from '@/utils/geolocation';
import 'qweather-icons/font/qweather-icons.css';
import './index.scss';

interface WeatherCardProps {
  onCityUpdate?: (city: CityInfo | null) => void;
  onLocationUpdate?: (location: LocationInfo | null) => void;
}

const WeatherCard: React.FC<WeatherCardProps> = ({
  onCityUpdate,
  onLocationUpdate
}) => {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [localSearchResults, setLocalSearchResults] = useState<CityInfo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [databaseInitialized, setDatabaseInitialized] = useState(false);

  // 天气数据状态
  const [weatherData, setWeatherData] = useState<any>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string>('');
  const [currentCity, setCurrentCity] = useState<CityInfo | null>(null);
  const [locationInfo, setLocationInfo] = useState<LocationInfo | null>(null);
  const [usingLocation, setUsingLocation] = useState(false);

  const throttleTimer = useRef<NodeJS.Timeout | null>(null);

  // 获取天气数据
  const fetchWeather = async (city?: CityInfo, location?: LocationInfo) => {
    try {
      setWeatherLoading(true);
      setWeatherError('');

      let response;
      let locationName = '未知城市';

      if (city) {
        response = await getWeatherByCity(city);
        locationName = city.name;
      } else if (location) {
        response = await getWeatherByLocation(location.latitude, location.longitude);
        locationName = location.city;
      } else if (currentCity) {
        response = await getWeatherByCity(currentCity);
        locationName = currentCity.name;
      } else {
        response = await getCurrentWeather();
        locationName = '深圳';
      }

      if (response && response.code === '200' && response.now) {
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
      setWeatherError('获取天气数据失败,请稍后重试');
    } finally {
      setWeatherLoading(false);
    }
  };

  // 初始化城市和位置
  const initializeCityAndLocation = async () => {
    const savedCity = getCityPreference();
    if (savedCity) {
      setCurrentCity(savedCity);
      if (onCityUpdate) onCityUpdate(savedCity);
      await fetchWeather(savedCity);
      return;
    }
    try {
      const location = await getCompleteLocationInfo();
      setLocationInfo(location);
      setUsingLocation(true);
      if (onLocationUpdate) onLocationUpdate(location);
      await fetchWeather(undefined, location);
    } catch (error) {
      const defaultCity: CityInfo = {
        name: '深圳',
        id: '101280601',
        country: '中国',
        province: '广东',
        lat: '22.54',
        lon: '114.06'
      };
      setCurrentCity(defaultCity);
      if (onCityUpdate) onCityUpdate(defaultCity);
      await fetchWeather(defaultCity);
    }
  };

  // 初始化城市数据库
  useEffect(() => {
    initializeCityDatabase()
      .then(() => {
        setDatabaseInitialized(true);
      })
      .catch((error) => {
        console.error(t('weather.databaseInitFailed'), error);
      });
  }, [t]);

  // 组件挂载时获取初始数据
  useEffect(() => {
    initializeCityAndLocation();
  }, []);

  // 定期更新天气数据
  useEffect(() => {
    const interval = setInterval(() => {
      if (usingLocation && locationInfo) {
        fetchWeather(undefined, locationInfo);
      } else if (currentCity) {
        fetchWeather(currentCity);
      } else {
        fetchWeather();
      }
    }, 360000); // 6分钟

    return () => clearInterval(interval);
  }, [usingLocation, locationInfo, currentCity]);

  const getWeatherIcon = (condition: string, iconCode?: string) => {
    if (iconCode) return `qi-${iconCode}`;

    const iconMap: Record<string, string> = {
      '晴': 'qi-100',
      '多云': 'qi-101',
      '阴': 'qi-104',
      '雨': 'qi-305',
      '雪': 'qi-400',
      '雾': 'qi-501',
      '霾': 'qi-502'
    };

    for (const [key, icon] of Object.entries(iconMap)) {
      if (condition.includes(key)) return icon;
    }

    return 'qi-100';
  };

  const handleCitySearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim().length < 2) {
      setLocalSearchResults([]);
      return;
    }

    if (databaseInitialized) {
      setIsSearching(true);
      try {
        const results = await searchCities(query, 20);
        setLocalSearchResults(results);
      } catch (error) {
        console.error(t('weather.citySearchFailed'), error);
        setLocalSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }
  };

  const throttledCitySearch = useCallback((query: string) => {
    if (throttleTimer.current) {
      clearTimeout(throttleTimer.current);
    }
    throttleTimer.current = setTimeout(() => {
      handleCitySearch(query);
    }, 300);
  }, [databaseInitialized, t]);

  useEffect(() => {
    return () => {
      if (throttleTimer.current) {
        clearTimeout(throttleTimer.current);
      }
    };
  }, []);

  const handleCitySelect = (city: CityInfo) => {
    setCurrentCity(city);
    setUsingLocation(false);
    saveCityPreference(city);
    if (onCityUpdate) onCityUpdate(city);
    if (onLocationUpdate) onLocationUpdate(null);
    fetchWeather(city);
    setIsModalOpen(false);
    setSearchQuery('');
    setLocalSearchResults([]);
  };

  const handleLocationRequest = async () => {
    try {
      setWeatherLoading(true);
      setWeatherError('');

      const location = await getCompleteLocationInfo();
      setLocationInfo(location);
      setUsingLocation(true);
      setCurrentCity(null);
      if (onCityUpdate) onCityUpdate(null);
      if (onLocationUpdate) onLocationUpdate(location);

      await fetchWeather(undefined, location);
      setIsModalOpen(false);
    } catch (error) {
      setWeatherError('获取地理位置失败,请手动选择城市');
    } finally {
      setWeatherLoading(false);
    }
  };

  const renderLoadingState = () => (
    <IonCard className='weather-card'>
      <IonCardHeader>
        <IonCardTitle>{t('weather.title')}</IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        <div className='loading-content'>
          <IonSpinner />
          <IonText>{t('weather.loading')}</IonText>
        </div>
      </IonCardContent>
    </IonCard>
  );

  const renderErrorState = () => (
    <IonCard className='weather-card'>
      <IonCardHeader>
        <IonCardTitle>{t('weather.title')}</IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        <div className='error-content'>
          <IonText color='danger'>{ weatherError }</IonText>
          <IonButton size='small' fill='clear' onClick={ () => setIsModalOpen(true) }>
            <IonIcon icon={ searchOutline } />
            {t('weather.selectCity')}
          </IonButton>
        </div>
      </IonCardContent>
    </IonCard>
  );

  const renderNoDataState = () => (
    <IonCard className='weather-card'>
      <IonCardHeader>
        <IonCardTitle>{t('weather.title')}</IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        <div className='no-data-content'>
          <IonText>{t('weather.noData')}</IonText>
          <IonButton size='small' fill='clear' onClick={ () => setIsModalOpen(true) }>
            <IonIcon icon={ searchOutline } />
            {t('weather.selectCity')}
          </IonButton>
        </div>
      </IonCardContent>
    </IonCard>
  );

  const renderCityModal = () => (
    <IonModal className='city-modal' isOpen={ isModalOpen } onDidDismiss={ () => setIsModalOpen(false) }>
      <IonContent className='ion-padding'>
        <div className='city-input-box'>
          <h2>{t('weather.selectCity')}</h2>

          <IonSearchbar
            value={ searchQuery }
            onIonInput={ (e) => throttledCitySearch(e.detail.value!) }
            placeholder={t('weather.searchCityPlaceholder')}
            showClearButton='focus'
            className='city-searchbar'
          />

          { isSearching && (
            <div className='search-loading'>
              <IonSpinner />
              <IonText>{t('weather.searching')}</IonText>
            </div>
          ) }

          { localSearchResults.length > 0 && (
            <>
              <h3 className='section-title'>{t('weather.searchResults')}</h3>
              <div className='city-list'>
                { localSearchResults.map((city) => (
                  <div key={ city.id } className='city-item' onClick={ () => handleCitySelect(city) }>
                    <div className='city-name'>{ city.name }</div>
                    <div className='city-info'>
                      { city.city && city.city !== city.name ? `${city.city}, ` : '' }
                      { city.province }, { city.country }
                    </div>
                  </div>
                )) }
              </div>
            </>
          ) }

          { searchQuery.trim().length > 0 && !isSearching && localSearchResults.length === 0 && (
            <div className='empty-state'>
              <IonIcon icon={ searchOutline } />
              <div>{t('weather.noResults')}</div>
              <small>{t('weather.tryOtherKeywords')}</small>
            </div>
          ) }

          { searchQuery.trim().length === 0 && (
            <>
              <h3 className='section-title'>{t('weather.hotCities')}</h3>
              <div className='city-list'>
                { [
                  { name: '北京', id: '101010100', country: '中国', province: '北京', city: '北京市', lat: '39.90', lon: '116.40' },
                  { name: '上海', id: '101020100', country: '中国', province: '上海', city: '上海市', lat: '31.23', lon: '121.47' },
                  { name: '广州', id: '101280101', country: '中国', province: '广东', city: '广州市', lat: '23.13', lon: '113.26' },
                  { name: '深圳', id: '101280601', country: '中国', province: '广东', city: '深圳市', lat: '22.55', lon: '114.07' },
                  { name: '杭州', id: '101210101', country: '中国', province: '浙江', city: '杭州市', lat: '30.27', lon: '120.15' },
                  { name: '成都', id: '101270101', country: '中国', province: '四川', city: '成都市', lat: '30.67', lon: '104.07' },
                  { name: '重庆', id: '101040100', country: '中国', province: '重庆', city: '重庆市', lat: '29.57', lon: '106.55' },
                  { name: '西安', id: '101110101', country: '中国', province: '陕西', city: '西安市', lat: '34.27', lon: '108.93' },
                  { name: '南京', id: '101190101', country: '中国', province: '江苏', city: '南京市', lat: '32.05', lon: '118.78' },
                  { name: '武汉', id: '101200101', country: '中国', province: '湖北', city: '武汉市', lat: '30.58', lon: '114.27' },
                  { name: '天津', id: '101030100', country: '中国', province: '天津', city: '天津市', lat: '39.13', lon: '117.20' },
                  { name: '苏州', id: '101190401', country: '中国', province: '江苏', city: '苏州市', lat: '31.32', lon: '120.62' }
                ].map((city) => (
                  <div key={ city.id } className='city-item' onClick={ () => handleCitySelect(city) }>
                    <div className='city-name'>{ city.name }</div>
                    <div className='city-info'>
                      { city.city && city.city !== city.name ? `${city.city}, ` : '' }
                      { city.province }, { city.country }
                    </div>
                  </div>
                )) }
              </div>
            </>
          ) }

          <IonButton expand='block' onClick={ handleLocationRequest } className='orange-btn mg-t-10'>
            <IonIcon icon={ locationOutline } slot='start' />
            {t('weather.getCurrentLocation')}
          </IonButton>

          <IonButton expand='block' fill='clear' onClick={ () => setIsModalOpen(false) } className='white-btn mg-t-10'>
            {t('weather.close')}
          </IonButton>
        </div>
      </IonContent>
    </IonModal>
  );

  if (weatherLoading) return renderLoadingState();
  if (weatherError) return renderErrorState();
  if (!weatherData) return renderNoDataState();

  return (
    <>
      <IonCard className='weather-card'>
        <IonCardHeader>
          <IonCardTitle>
            <i className={ `wi ${getWeatherIcon(weatherData.condition, weatherData.icon)}` } />
            { weatherData.location } {t('weather.weather')}
            <IonButton size='small' fill='clear' onClick={ () => setIsModalOpen(true) } className='city-selector-btn'>
              <IonIcon icon={ searchOutline } />
            </IonButton>
          </IonCardTitle>
        </IonCardHeader>

        <IonCardContent>
          <div className='weather-main'>
            <div className='temperature'>
              <IonText className='temp-value'>{ weatherData.temp || weatherData.temperature }°C</IonText>
              <IonText className='condition'>{ weatherData.text || weatherData.condition }</IonText>
            </div>
          </div>

          <IonRow className='weather-details'>
            <IonCol size='6'>
              <div className='detail-item'>
                <IonIcon icon={ waterOutline } />
                <IonText>{t('weather.humidity')} { weatherData.humidity || weatherData.humidity }%</IonText>
              </div>
            </IonCol>
            <IonCol size='6'>
              <div className='detail-item'>
                <IonIcon icon={ eyeOutline } />
                <IonText>{t('weather.visibility')} { weatherData.vis || weatherData.visibility || '--' }km</IonText>
              </div>
            </IonCol>
            <IonCol size='6'>
              <div className='detail-item'>
                <IonIcon icon={ navigateOutline } />
                <IonText>{t('weather.windSpeed')} { weatherData.windSpeed || '--' }km/h</IonText>
              </div>
            </IonCol>
            <IonCol size='6'>
              <div className='detail-item'>
                <IonIcon icon={ compassOutline } />
                <IonText>{ weatherData.windDir || weatherData.windDirection || '--' }</IonText>
              </div>
            </IonCol>
            <IonCol size='6'>
              <div className='detail-item'>
                <IonIcon icon={ speedometerOutline } />
                <IonText>{t('weather.pressure')} { weatherData.pressure || '--' }hPa</IonText>
              </div>
            </IonCol>
            <IonCol size='6'>
              <div className='detail-item'>
                <IonIcon icon={ rainyOutline } />
                <IonText>{t('weather.precipitation')} { weatherData.precip || '--' }mm</IonText>
              </div>
            </IonCol>
          </IonRow>

          <div className='update-time'>
            <IonText color='medium'>{t('weather.updateTime')}: { weatherData.updateTime }</IonText>
          </div>
        </IonCardContent>
      </IonCard>



      { renderCityModal() }
    </>
  );
};

export default WeatherCard; 