import React, { useEffect, useRef } from 'react';
import echarts, { EChartsType } from '@/utils/echarts';

interface BarChartProps {
  data: {
    dates: string[];
    users: number[];
    apis: number[];
    products: number[];
  };
}

const BarChart: React.FC<BarChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<EChartsType | null>(null);
  const checkDOMSize = (element: HTMLElement): boolean => {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };

  const initChart = () => {
    if (!chartRef.current) return;

    if (!checkDOMSize(chartRef.current)) {
      setTimeout(initChart, 200);
      return;
    }
    if (chartInstance.current) {
      chartInstance.current.dispose();
    }

    chartInstance.current = echarts.init(chartRef.current, null, {
      useDirtyRect: true,
    });

    const option = {
      animation: true,
      animationDuration: 1500,
      animationEasing: 'elasticOut' as const,
      animationDelay: 0,
      animationDurationUpdate: 1000,
      animationEasingUpdate: 'cubicInOut' as const,
      animationDelayUpdate: 0,

      title: {
        text: '数据对比',
        left: 'center',
        textStyle: {
          color: '#333',
          fontSize: 16
        }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      legend: {
        data: ['用户数量', 'API数量', '产品数量'],
        bottom: 10
      },
      toolbox: {
        feature: {
          saveAsImage: {
            title: '保存为图片'
          }
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true
      },
      xAxis: [
        {
          type: 'category',
          data: data.dates,
          axisLabel: {
            color: '#666'
          }
        }
      ],
      yAxis: [
        {
          type: 'value',
          axisLabel: {
            color: '#666'
          }
        }
      ],
      series: [
        {
          name: '用户数量',
          type: 'bar',
          emphasis: {
            focus: 'series'
          },
          data: data.users,
          itemStyle: {
            color: '#8B0000',
            borderRadius: [4, 4, 0, 0]
          },
          // 单独的动画配置
          animation: true,
          animationDelay: function (idx: number) {
            return idx * 100;
          }
        },
        {
          name: 'API数量',
          type: 'bar',
          emphasis: {
            focus: 'series'
          },
          data: data.apis,
          itemStyle: {
            color: '#A52A2A',
            borderRadius: [4, 4, 0, 0]
          },
          // 单独的动画配置
          animation: true,
          animationDelay: function (idx: number) {
            return idx * 100 + 200;
          }
        },
        {
          name: '产品数量',
          type: 'bar',
          emphasis: {
            focus: 'series'
          },
          data: data.products,
          itemStyle: {
            color: '#DC143C',
            borderRadius: [4, 4, 0, 0]
          },
          animation: true,
          animationDelay: function (idx: number) {
            return idx * 100 + 400;
          }
        }
      ]
    };

    chartInstance.current.setOption(option);
    const handleResize = () => {
      if (chartInstance.current) {
        chartInstance.current.resize();
      }
    };

    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(() => {
      if (chartInstance.current) {
        chartInstance.current.resize();
      }
    });

    resizeObserver.observe(chartRef.current);

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      if (chartInstance.current) {
        chartInstance.current.dispose();
      }
    };
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      initChart();
    }, 100);

    return () => {
      clearTimeout(timer);
      if (chartInstance.current) {
        chartInstance.current.dispose();
      }
    };
  }, []);

  useEffect(() => {
    if (chartInstance.current && data) {
      const updateOption = {
        xAxis: [
          {
            data: data.dates
          }
        ],
        series: [
          {
            data: data.users,
            animationDelay: function (idx: number) {
              return idx * 50;
            }
          },
          {
            data: data.apis,
            animationDelay: function (idx: number) {
              return idx * 50 + 100;
            }
          },
          {
            data: data.products,
            animationDelay: function (idx: number) {
              return idx * 50 + 200;
            }
          }
        ]
      };

      chartInstance.current.setOption(updateOption);
    }
  }, [data]);

  return (
    <div
      ref={ chartRef }
      style={ {
        width: '100%',
        height: '400px',
        minHeight: '400px',
        minWidth: '300px',
        boxSizing: 'border-box',
        overflow: 'hidden'
      } }
    />
  );
};

export default BarChart; 