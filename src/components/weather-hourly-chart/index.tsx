import React, { useState, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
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
  IonGrid,
  IonRow,
  IonCol
} from '@ionic/react';
import { refreshOutline, expandOutline, closeOutline } from 'ionicons/icons';
import { getHourlyWeatherForecast, getHourlyWeatherByCity, getHourlyWeatherByLocation } from '@/api/weather';
import { CityInfo } from '@/utils/geolocation';
import 'qweather-icons/font/qweather-icons.css';
import './index.scss';

interface HourlyWeatherData {
  fxTime: string;
  temp: string;
  icon: string;
  text: string;
  wind360: string;
  windDir: string;
  windScale: string;
  windSpeed: string;
  humidity: string;
  pop: string;
  precip: string;
  pressure: string;
  cloud: string;
  dew: string;
}

interface HourlyWeatherResponse {
  code: string;
  updateTime: string;
  fxLink: string;
  hourly: HourlyWeatherData[];
}

interface WeatherHourlyChartProps {
  currentCity?: CityInfo;
  userLocation?: { latitude: number; longitude: number };
}

const WeatherHourlyChart: React.FC<WeatherHourlyChartProps> = ({
  currentCity,
  userLocation
}) => {
  const [hourlyData, setHourlyData] = useState<HourlyWeatherData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hours, setHours] = useState<'24h' | '72h' | '168h'>('24h');
  const [displayMode, setDisplayMode] = useState<'temp' | 'humidity' | 'wind'>('temp');
  const [isFullscreen, setIsFullscreen] = useState(false);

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
        setError('获取逐小时天气数据失败');
      }
    } catch (err) {
      console.error('Load hourly weather failed:', err);
      setError('获取逐小时天气数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHourlyWeather();
  }, [currentCity, userLocation, hours]);

  // 当数据加载完成后，确保当前时间在视图中央
  useEffect(() => {
    if (hourlyData.length > 0) {
      const weatherIconsRow = document.querySelector('.weather-icons-row') as HTMLElement;
      if (weatherIconsRow) {
        const currentTimeItem = weatherIconsRow.querySelector('.weather-icon-item.current-time') as HTMLElement;
        if (currentTimeItem) {
          setTimeout(() => {
            const scrollLeft = currentTimeItem.offsetLeft - (weatherIconsRow.clientWidth / 2) + (currentTimeItem.clientWidth / 2);
            weatherIconsRow.scrollTo({ left: scrollLeft, behavior: 'smooth' });
          }, 100); // 延迟确保DOM已渲染
        }
      }
    }
  }, [hourlyData, isFullscreen]);

  const getChartOption = () => {
    if (!hourlyData.length) return {};

    const displayCount = isFullscreen ? hourlyData.length : Math.min(hourlyData.length, 24);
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
          name: '温度',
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
          name: '降水概率',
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
          name: '湿度',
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
          name: '风速',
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
        text: `逐小时天气预报 (${hours})`,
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
            <div style="padding: 8px;">
              <div style="font-weight: bold; margin-bottom: 4px;">${dates[index]} ${times[index]}</div>
              <div style="display: flex; align-items: center; margin-bottom: 4px;">
                <i class="qi qi-${item.icon}" style="margin-right: 8px; font-size: 16px;"></i>
                <span>${item.text}</span>
              </div>
              <div>温度: ${item.temp}°C</div>
              <div>湿度: ${item.humidity}%</div>
              <div>风速: ${item.windSpeed}km/h</div>
              <div>风向: ${item.windDir}</div>
              <div>降水概率: ${item.pop}%</div>
            </div>
          `;
        }
      },
      legend: {
        data: displayMode === 'temp' ? ['温度', '降水概率'] :
          displayMode === 'humidity' ? ['湿度'] : ['风速'],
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
          name: '温度(°C)',
          position: 'left',
          axisLabel: {
            formatter: '{value}°C'
          }
        },
        {
          type: 'value',
          name: '降水概率(%)',
          position: 'right',
          axisLabel: {
            formatter: '{value}%'
          }
        }
      ] : [
        {
          type: 'value',
          name: displayMode === 'humidity' ? '湿度(%)' : '风速(km/h)',
          axisLabel: {
            formatter: displayMode === 'humidity' ? '{value}%' : '{value}km/h'
          }
        }
      ],
      series: series
    };
  };

  const renderWeatherIcons = () => {
    if (!hourlyData.length) return null;

    const displayCount = isFullscreen ? hourlyData.length : Math.min(hourlyData.length, 12);
    const data = hourlyData.slice(0, displayCount);

    // 找到最接近当前时间的索引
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

    // 只有在时间差小于1小时时才认为是"当前时间"
    const isCurrentTime = minTimeDiff < 60 * 60 * 1000; // 1小时
    if (!isCurrentTime) {
      currentTimeIndex = -1;
    }

    return (
      <div className="weather-icons-row">
        { data.map((item, index) => (
          <div
            key={ index }
            className={ `weather-icon-item ${index === currentTimeIndex ? 'current-time' : ''}` }
          >
            <div className="time">{ formatTime(item.fxTime) }</div>
            <i className={ `qi ${getWeatherIcon(item.icon)}` } />
            <div className="temp">{ item.temp }°</div>
            <div className="desc">{ item.text }</div>
          </div>
        )) }
      </div>
    );
  };

  if (loading) {
    return (
      <IonCard className="weather-hourly-chart loading">
        <IonCardContent>
          <div className="loading-content">
            <IonSpinner />
            <IonText>加载逐小时天气数据...</IonText>
          </div>
        </IonCardContent>
      </IonCard>
    );
  }

  if (error) {
    return (
      <IonCard className="weather-hourly-chart error">
        <IonCardHeader>
          <IonCardTitle>逐小时天气预报</IonCardTitle>
        </IonCardHeader>
        <IonCardContent>
          <div className="error-content">
            <IonText color="danger">{ error }</IonText>
            <IonButton size="small" fill="clear" onClick={ loadHourlyWeather }>
              <IonIcon icon={ refreshOutline } />
              重试
            </IonButton>
          </div>
        </IonCardContent>
      </IonCard>
    );
  }

  return (
    <IonCard className={ `weather-hourly-chart ${isFullscreen ? 'fullscreen' : ''}` }>
      <IonCardHeader>
        <IonCardTitle>
          逐小时天气预报
          <div className="header-controls">
            <IonButton
              size="small"
              fill="clear"
              onClick={ () => setIsFullscreen(!isFullscreen) }
            >
              <IonIcon icon={ isFullscreen ? closeOutline : expandOutline } />
            </IonButton>
            <IonButton size="small" fill="clear" onClick={ loadHourlyWeather }>
              <IonIcon icon={ refreshOutline } />
            </IonButton>
          </div>
        </IonCardTitle>
      </IonCardHeader>

      <IonCardContent>
        <IonGrid>
          <IonRow>
            <IonCol size="12" size-md={ isFullscreen ? "6" : "12" }>
              <IonSegment
                value={ hours }
                onIonChange={ e => setHours(e.detail.value as '24h' | '72h' | '168h') }
                className="hours-segment"
              >
                <IonSegmentButton value="24h">
                  <IonLabel>24小时</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="72h">
                  <IonLabel>72小时</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="168h">
                  <IonLabel>168小时</IonLabel>
                </IonSegmentButton>
              </IonSegment>
            </IonCol>

            <IonCol size="12" size-md={ isFullscreen ? "6" : "12" }>
              <IonSegment
                value={ displayMode }
                onIonChange={ e => setDisplayMode(e.detail.value as 'temp' | 'humidity' | 'wind') }
                className="display-mode-segment"
              >
                <IonSegmentButton value="temp">
                  <IonLabel>温度</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="humidity">
                  <IonLabel>湿度</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="wind">
                  <IonLabel>风速</IonLabel>
                </IonSegmentButton>
              </IonSegment>
            </IonCol>
          </IonRow>
        </IonGrid>

        { renderWeatherIcons() }

        <div className="chart-container">
          <ReactECharts
            option={ getChartOption() }
            style={ {
              height: isFullscreen ? '500px' : '100%',
              width: '100%',
              minHeight: '300px'
            } }
            opts={ { renderer: 'svg' } }
          />
        </div>
      </IonCardContent>
    </IonCard>
  );
};

export default WeatherHourlyChart; 