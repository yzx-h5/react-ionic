import React, { useState, useEffect, useRef, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import echarts from '@/utils/echarts';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonButton,
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonSpinner,
  IonText,
  IonModal,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonContent,
} from '@ionic/react';
import { refreshOutline, expandOutline, closeOutline } from 'ionicons/icons';
import { useTranslation } from '@/hooks/useTranslation';
import { getHourlyWeatherForecast, getHourlyWeatherByCity, getHourlyWeatherByLocation } from '@/api/weather';
import { HourlyWeatherData, HourlyWeatherResponse } from '@/types/WeatherChart';
import { WeatherHourlyChartProps } from '../../types/WeatherHourlyChartProps';
import { DisplayMode } from '@/types/WeatherHourlyChart';
import { buildChartOption } from './chartOption';
import { formatMonthDay, formatTime } from '../../utils/common';
import 'qweather-icons/font/qweather-icons.css';
import './index.scss';

const WeatherHourlyChart: React.FC<WeatherHourlyChartProps> = ({
  currentCity,
  userLocation
}) => {
  const { t } = useTranslation();
  const [hourlyData, setHourlyData] = useState<HourlyWeatherData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hours, setHours] = useState<'24h' | '72h' | '168h'>('24h');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('temp');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const modalChartRef = useRef<any>(null);
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const [isChartContainerReady, setIsChartContainerReady] = useState(false);


  const handleModalDidPresent = () => {
    if (modalChartRef.current) {
      const chartInstance = modalChartRef.current.getEchartsInstance();
      if (chartInstance) {
        chartInstance.resize();
        chartInstance.setOption(getChartOption(true), true);
      }
    }
    window.dispatchEvent(new Event('resize'));
  };

  useEffect(() => {
    if (isModalOpen && modalChartRef.current) {
      const chartInstance = modalChartRef.current.getEchartsInstance();
      if (chartInstance) {
        setTimeout(() => {
          chartInstance.setOption(getChartOption(true), true);
          chartInstance.resize();
        }, 100);
      }
    }
  }, [hourlyData, hours, displayMode, isModalOpen]);

  const getWeatherIcon = (iconCode: string) => {
    return `qi-${iconCode}`;
  };

  const getDateKey = (timeString: string) => {
    const date = new Date(timeString);
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const dateColorMap = useMemo(() => {
    const dateColors = [
      'var(--ion-color-primary)',
      'var(--ion-color-tertiary)',
      'var(--ion-color-warning)',
      'var(--ion-color-success)'
    ];
    const map = new Map<string, string>();
    hourlyData.forEach((item) => {
      const key = getDateKey(item.fxTime);
      if (!map.has(key)) {
        const color = dateColors[map.size % dateColors.length];
        map.set(key, color);
      }
    });
    return map;
  }, [hourlyData]);

  const getDateColor = (timeString: string) => {
    const key = getDateKey(timeString);
    return dateColorMap.get(key) || 'var(--ion-color-medium)';
  };

  const loadHourlyWeather = async () => {
    setLoading(true);
    setError(null);

    try {
      let response: HourlyWeatherResponse;

      if (currentCity) {
        response = await getHourlyWeatherByCity(currentCity, hours);
      } else if (userLocation) {
        response = await getHourlyWeatherByLocation(userLocation.latitude, userLocation.longitude, hours);
      } else {
        response = await getHourlyWeatherForecast(undefined, hours);
      }

      if (response.code === '200' && response.hourly) {
        setHourlyData(response.hourly);
      } else {
        setError(t('weather.error'));
      }
    } catch (err) {
      console.error('Load hourly weather failed:', err);
      setError(t('weather.error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHourlyWeather();
  }, [currentCity, userLocation, hours, t]);


  useEffect(() => {
    const element = chartContainerRef.current;
    if (!element) return;

    const checkSizeReady = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;

      if (width > 0 && height > 0) {
        setIsChartContainerReady(true);
      }
    };

    const timers: NodeJS.Timeout[] = [];
    timers.push(setTimeout(checkSizeReady, 0));
    timers.push(setTimeout(checkSizeReady, 100));
    timers.push(setTimeout(checkSizeReady, 300));
    timers.push(setTimeout(checkSizeReady, 500));


    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        checkSizeReady();
      });
      resizeObserver.observe(element);
    }


    const onResize = () => checkSizeReady();
    window.addEventListener('resize', onResize);

    return () => {
      timers.forEach(timer => clearTimeout(timer));
      window.removeEventListener('resize', onResize);
      if (resizeObserver && element) {
        try { resizeObserver.unobserve(element); } catch { }
      }
    };
  }, []);


  useEffect(() => {
    if (hourlyData.length > 0) {
      const weatherIconsRow = document.querySelector('.weather-icons-row') as HTMLElement;
      if (weatherIconsRow) {
        const currentTimeItem = weatherIconsRow.querySelector('.weather-icon-item.current-time') as HTMLElement;
        if (currentTimeItem) {
          setTimeout(() => {
            const scrollLeft = currentTimeItem.offsetLeft - (weatherIconsRow.clientWidth / 2) + (currentTimeItem.clientWidth / 2);
            weatherIconsRow.scrollTo({ left: scrollLeft, behavior: 'smooth' });
          }, 100);
        }
      }

      const element = chartContainerRef.current;
      if (element) {
        setTimeout(() => {
          const width = element.clientWidth;
          const height = element.clientHeight;
          if (width > 0 && height > 0 && !isChartContainerReady) {
            setIsChartContainerReady(true);
          }
        }, 100);
      }
    }
  }, [hourlyData, isChartContainerReady]);

  const getDisplayCount = (isModalView = false) => {
    const parsedHours = parseInt(hours, 10);
    const targetHours = Number.isFinite(parsedHours) ? parsedHours : 24;
    return Math.min(hourlyData.length, targetHours);
  };

  const getChartOption = (isModalView = false) => buildChartOption({
    hourlyData,
    hours,
    displayMode,
    isModalView,
    formatTime,
    formatMonthDay,
    getDisplayCount,
    t
  });

  const renderWeatherIcons = (isModalView = false) => {
    if (!hourlyData.length) return null;

    const displayCount = getDisplayCount(isModalView);
    const data = hourlyData.slice(0, displayCount);


    const now = new Date();
    let currentTimeIndex = -1;
    let minTimeDiff = Infinity;

    data.forEach((item, index) => {
      const itemTime = new Date(item.fxTime);
      const timeDiff = Math.abs(itemTime.getTime() - now.getTime());
      if (timeDiff < minTimeDiff) {
        minTimeDiff = timeDiff;
        currentTimeIndex = index;
      }
    });


    const isCurrentTime = minTimeDiff < 60 * 60 * 1000;
    if (!isCurrentTime) {
      currentTimeIndex = -1;
    }

    return (
      <div className='weather-icons-row'>
        {data.map((item, index) => (
          <div
            key={index}
            className={`weather-icon-item ${index === currentTimeIndex ? 'current-time' : ''}`}
          >
            <div
              className='date'
              style={index === currentTimeIndex ? undefined : { color: getDateColor(item.fxTime) }}
            >
              {formatMonthDay(item.fxTime)}
            </div>
            <div className='time'>{formatTime(item.fxTime)}</div>
            <i className={`qi ${getWeatherIcon(item.icon)}`} />
            <div className='temp'>{item.temp}°</div>
            <div className='desc'>{item.text}</div>
          </div>
        ))}
      </div>
    );
  };

  const renderModalContent = () => (
    <IonContent className='weather-hourly-chart-modal'>
      <div className='modal-weather-content' onClick={(e) => e.stopPropagation()}>
        <div className='segments-container'>
          <IonSegment
            value={hours}
            onIonChange={(e) => {
              e.stopPropagation();
              setHours(e.detail.value as '24h' | '72h' | '168h');
            }}
            className='hours-segment'
          >
            <IonSegmentButton value='24h'>
              <IonLabel>{t('weather.hours24')}</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value='72h'>
              <IonLabel>{t('weather.hours72')}</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value='168h'>
              <IonLabel>{t('weather.hours168')}</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </div>

        {renderWeatherIcons(true)}

        <div className='chart-container modal-chart'>
          <ReactECharts
            ref={modalChartRef}
            option={getChartOption(true)}
            style={{
              height: '400px',
              width: '100%',
              minHeight: '400px'
            }}
            opts={{
              renderer: 'svg',
              width: 'auto',
              height: 'auto'
            }}
            echarts={echarts}
          />
        </div>
      </div>
    </IonContent>
  );

  if (loading) {
    return (
      <IonCard className='weather-hourly-chart loading'>
        <IonCardContent>
          <div className='loading-content'>
            <IonSpinner />
            <IonText>{t('weather.loadingHourlyData')}</IonText>
          </div>
        </IonCardContent>
      </IonCard>
    );
  }

  if (error) {
    return (
      <IonCard className='weather-hourly-chart error'>
        <IonCardHeader>
          <IonCardTitle>{t('weather.hourlyWeather')}</IonCardTitle>
        </IonCardHeader>
        <IonCardContent>
          <div className='error-content'>
            <IonText color='danger'>{error}</IonText>
            <IonButton size='small' fill='clear' onClick={loadHourlyWeather}>
              <IonIcon icon={refreshOutline} />
              {t('weather.retry')}
            </IonButton>
          </div>
        </IonCardContent>
      </IonCard>
    );
  }

  return (
    <>
      <IonCard className='weather-hourly-chart'>
        <IonCardHeader>
          <IonCardTitle>
            <div className='header-controls'>
              <IonSegment
                value={hours}
                onIonChange={e => setHours(e.detail.value as '24h' | '72h' | '168h')}
                className='hours-segment'
              >
                <IonSegmentButton value='24h'>
                  <IonLabel>{t('weather.hours24')}</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value='72h'>
                  <IonLabel>{t('weather.hours72')}</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value='168h'>
                  <IonLabel>{t('weather.hours168')}</IonLabel>
                </IonSegmentButton>
              </IonSegment>
              <IonButton size='small' fill='clear' onClick={loadHourlyWeather}>
                <IonIcon icon={refreshOutline} />
              </IonButton>
              <IonButton
                size='small'
                fill='clear'
                onClick={() => setIsModalOpen(true)}
              >
                <IonIcon icon={expandOutline} />
              </IonButton>
            </div>
          </IonCardTitle>
        </IonCardHeader>

        <IonCardContent>
          {renderWeatherIcons()}

          <div className='chart-container' ref={chartContainerRef}>
            {isChartContainerReady && (
              <ReactECharts
                option={getChartOption()}
                style={{
                  height: '100%',
                  width: '100%',
                  minHeight: '270px'
                }}
                opts={{
                  renderer: 'svg',
                }}
                onChartReady={(chart) => {
                  setTimeout(() => chart.resize(), 0);
                }}
                echarts={echarts}
              />
            )}
          </div>
        </IonCardContent>
      </IonCard>

      { }
      <IonModal
        isOpen={isModalOpen}
        onDidDismiss={() => setIsModalOpen(false)}
        onDidPresent={handleModalDidPresent}
        backdropDismiss={true}
        showBackdrop={true}
        canDismiss={true}
        breakpoints={[0, 1]}
        initialBreakpoint={1}
        className="weather-fullscreen-modal"
      >
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="end">
              <IonButton fill="clear" onClick={() => setIsModalOpen(false)}>
                <IonIcon icon={closeOutline} />
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        {renderModalContent()}
      </IonModal>
    </>
  );
};

export default WeatherHourlyChart; 