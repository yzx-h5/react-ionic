import React, { useState, useEffect, useRef } from 'react';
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
import { useTranslation } from 'react-i18next';
import { getHourlyWeatherForecast, getHourlyWeatherByCity, getHourlyWeatherByLocation } from '@/api/weather';
import { HourlyWeatherData, HourlyWeatherResponse } from '@/types/WeatherChart';
import { CityInfo, LocationInfo } from '@/types/Geolocation';
import 'qweather-icons/font/qweather-icons.css';
import './index.scss';

interface WeatherHourlyChartProps {
  currentCity?: CityInfo;
  userLocation?: LocationInfo;
}

const WeatherHourlyChart: React.FC<WeatherHourlyChartProps> = ({
  currentCity,
  userLocation
}) => {
  const { t } = useTranslation();
  const [hourlyData, setHourlyData] = useState<HourlyWeatherData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hours, setHours] = useState<'24h' | '72h' | '168h'>('24h');
  const [displayMode, setDisplayMode] = useState<'temp' | 'humidity' | 'wind'>('temp');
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

  const handleModalWillDismiss = () => {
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

  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const formatDate = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit'
    });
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
        try { resizeObserver.unobserve(element); } catch {}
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

  const getChartOption = (isModalView = false) => {
    if (!hourlyData.length) return {};

    const displayCount = isModalView ? hourlyData.length : Math.min(hourlyData.length, 24);
    const data = hourlyData.slice(0, displayCount);

    const times = data.map(item => formatTime(item.fxTime));
    const dates = data.map(item => formatDate(item.fxTime));
    const temps = data.map(item => parseInt(item.temp));
    const humidity = data.map(item => parseInt(item.humidity));
    const windSpeed = data.map(item => parseInt(item.windSpeed));
    const icons = data.map(item => item.icon);
    const texts = data.map(item => item.text);
    const pops = data.map(item => parseInt(item.pop) || 0);

    let series: any[] = [];

    if (displayMode === 'temp') {
      series = [
        {
          name: t('weather.temperature'),
          type: 'line',
          yAxisIndex: 0,
          data: temps,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: {
            color: '#ff6b6b',
            width: 3
          },
          itemStyle: {
            color: '#ff6b6b'
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [{
                offset: 0, color: 'rgba(255, 107, 107, 0.3)'
              }, {
                offset: 1, color: 'rgba(255, 107, 107, 0.1)'
              }]
            }
          }
        },
        {
          name: t('weather.precipitationProbability'),
          type: 'bar',
          yAxisIndex: 1,
          data: pops,
          itemStyle: {
            color: '#4ecdc4'
          },
          barWidth: '50%'
        }
      ];
    } else if (displayMode === 'humidity') {
      series = [
        {
          name: t('weather.humidity'),
          type: 'line',
          yAxisIndex: 0,
          data: humidity,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: {
            color: '#4ecdc4',
            width: 3
          },
          itemStyle: {
            color: '#4ecdc4'
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [{
                offset: 0, color: 'rgba(78, 205, 196, 0.3)'
              }, {
                offset: 1, color: 'rgba(78, 205, 196, 0.1)'
              }]
            }
          }
        }
      ];
    } else if (displayMode === 'wind') {
      series = [
        {
          name: t('weather.windSpeed'),
          type: 'line',
          yAxisIndex: 0,
          data: windSpeed,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: {
            color: '#45b7d1',
            width: 3
          },
          itemStyle: {
            color: '#45b7d1'
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [{
                offset: 0, color: 'rgba(69, 183, 209, 0.3)'
              }, {
                offset: 1, color: 'rgba(69, 183, 209, 0.1)'
              }]
            }
          }
        }
      ];
    }

    return {
      title: {
        text: t('weather.hourlyWeatherWithPeriod', { hours }),
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold'
        }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#6a7985'
          }
        },
        formatter: function (params: any) {
          const index = params[0].dataIndex;
          const item = data[index];

          return `
            <div style='padding: 8px;'>
              <div style='font-weight: bold; margin-bottom: 4px;'>${dates[index]} ${times[index]}</div>
              <div style='display: flex; align-items: center; margin-bottom: 4px;'>
                <i class='qi qi-${item.icon}' style='margin-right: 8px; font-size: 16px;'></i>
                <span>${item.text}</span>
              </div>
              <div>${t('weather.temperature')}: ${item.temp}°C</div>
              <div>${t('weather.humidity')}: ${item.humidity}%</div>
              <div>${t('weather.windSpeed')}: ${item.windSpeed}km/h</div>
              <div>${t('weather.windDirection')}: ${item.windDir}</div>
              <div>${t('weather.precipitationProbability')}: ${item.pop}%</div>
            </div>
          `;
        }
      },
      legend: {
        data: displayMode === 'temp' ? [t('weather.temperature'), t('weather.precipitationProbability')] :
          displayMode === 'humidity' ? [t('weather.humidity')] : [t('weather.windSpeed')],
        top: 30
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '20%',
        containLabel: true
      },
      xAxis: [
        {
          type: 'category',
          boundaryGap: false,
          data: times,
          axisLabel: {
            rotate: 45,
            fontSize: 10
          }
        }
      ],
      yAxis: displayMode === 'temp' ? [
        {
          type: 'value',
          name: t('weather.tempUnit'),
          position: 'left',
          axisLabel: {
            formatter: '{value}°C'
          }
        },
        {
          type: 'value',
          name: t('weather.precipProbabilityUnit'),
          position: 'right',
          axisLabel: {
            formatter: '{value}%'
          }
        }
      ] : [
        {
          type: 'value',
          name: displayMode === 'humidity' ? t('weather.humidityUnit') : t('weather.windSpeedUnit'),
          axisLabel: {
            formatter: displayMode === 'humidity' ? '{value}%' : '{value}km/h'
          }
        }
      ],
      series: series
    };
  };

  const renderWeatherIcons = (isModalView = false) => {
    if (!hourlyData.length) return null;

    const displayCount = isModalView ? hourlyData.length : Math.min(hourlyData.length, 12);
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
        { data.map((item, index) => (
          <div
            key={ index }
            className={ `weather-icon-item ${index === currentTimeIndex ? 'current-time' : ''}` }
          >
            <div className='time'>{ formatTime(item.fxTime) }</div>
            <i className={ `qi ${getWeatherIcon(item.icon)}` } />
            <div className='temp'>{ item.temp }°</div>
            <div className='desc'>{ item.text }</div>
          </div>
        )) }
      </div>
    );
  };

  
  const renderModalContent = () => (
    <IonContent className='weather-hourly-chart-modal'>
      <div className='modal-weather-content' onClick={ (e) => e.stopPropagation() }>
        <div className='segments-container'>
          <IonSegment
            value={ hours }
            onIonChange={ (e) => {
              e.stopPropagation();
              setHours(e.detail.value as '24h' | '72h' | '168h');
            } }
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

          <IonSegment
            value={ displayMode }
            onIonChange={ (e) => {
              e.stopPropagation();
              setDisplayMode(e.detail.value as 'temp' | 'humidity' | 'wind');
            } }
            className='display-mode-segment'
          >
            <IonSegmentButton value='temp'>
              <IonLabel>{t('weather.temperature')}</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value='humidity'>
              <IonLabel>{t('weather.humidity')}</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value='wind'>
              <IonLabel>{t('weather.windSpeed')}</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </div>

        { renderWeatherIcons(true) }

        <div className='chart-container modal-chart'>
          <ReactECharts
            ref={ modalChartRef }
            option={ getChartOption(true) }
            style={ {
              height: '400px',
              width: '100%',
              minHeight: '400px'
            } }
            opts={ {
              renderer: 'svg',
              width: 'auto',
              height: 'auto'
            } }
            echarts={ echarts }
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
            <IonText color='danger'>{ error }</IonText>
            <IonButton size='small' fill='clear' onClick={ loadHourlyWeather }>
              <IonIcon icon={ refreshOutline } />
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
              <IonButton
                size='small'
                fill='clear'
                onClick={ () => setIsModalOpen(true) }
              >
                <IonIcon icon={ expandOutline } />
              </IonButton>
              <IonButton size='small' fill='clear' onClick={ loadHourlyWeather }>
                <IonIcon icon={ refreshOutline } />
              </IonButton>
            </div>
          </IonCardTitle>
        </IonCardHeader>

        <IonCardContent>
          <div className='segments-container'>
            <IonSegment
              value={ hours }
              onIonChange={ e => setHours(e.detail.value as '24h' | '72h' | '168h') }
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

            <IonSegment
              value={ displayMode }
              onIonChange={ e => setDisplayMode(e.detail.value as 'temp' | 'humidity' | 'wind') }
              className='display-mode-segment'
            >
              <IonSegmentButton value='temp'>
                <IonLabel>{t('weather.temperature')}</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value='humidity'>
                <IonLabel>{t('weather.humidity')}</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value='wind'>
                <IonLabel>{t('weather.windSpeed')}</IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </div>

          { renderWeatherIcons() }

          <div className='chart-container' ref={ chartContainerRef }>
            { isChartContainerReady && (
              <ReactECharts
                option={ getChartOption() }
                style={ {
                  height: '100%',
                  width: '100%',
                  minHeight: '270px'
                } }
                opts={ { 
                  renderer: 'svg',
                } }
                onChartReady={ (chart) => {
                  setTimeout(() => chart.resize(), 0);
                } }
                echarts={ echarts }
              />
            ) }
          </div>
        </IonCardContent>
      </IonCard>

      { }
      <IonModal
        isOpen={ isModalOpen }
        onDidDismiss={ () => setIsModalOpen(false) }
        onDidPresent={ handleModalDidPresent }
        onWillDismiss={ handleModalWillDismiss }
        backdropDismiss={ true }
        showBackdrop={ true }
        canDismiss={ true }
        breakpoints={[0, 1]}
        initialBreakpoint={1}
        className="weather-fullscreen-modal"
      >
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="end">
              <IonButton fill="clear" onClick={ () => setIsModalOpen(false) }>
                <IonIcon icon={ closeOutline } />
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        { renderModalContent() }
      </IonModal>
    </>
  );
};

export default WeatherHourlyChart; 