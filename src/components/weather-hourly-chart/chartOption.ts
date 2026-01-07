import { BuildChartOptionParams, DisplayMode } from '@/types/WeatherHourlyChart';

export const buildChartOption = ({
  hourlyData,
  hours,
  displayMode,
  isModalView = false,
  formatTime,
  formatMonthDay,
  getDisplayCount,
  t
}: BuildChartOptionParams) => {
  if (!hourlyData.length) return {};

  const displayCount = getDisplayCount(isModalView);
  const data = hourlyData.slice(0, displayCount);

  const times = data.map(item => formatTime(item.fxTime));
  const dates = data.map(item => formatMonthDay(item.fxTime));
  const temps = data.map(item => parseInt(item.temp));
  const humidity = data.map(item => parseInt(item.humidity));
  const windSpeed = data.map(item => parseInt(item.windSpeed));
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

