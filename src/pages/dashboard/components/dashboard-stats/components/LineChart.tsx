import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface LineChartProps {
  data: {
    dates: string[];
    javascript: number[];
    python: number[];
    java: number[];
    typescript: number[];
    csharp: number[];
  };
}

const LineChart: React.FC<LineChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  // 检查DOM元素是否有有效的尺寸
  const checkDOMSize = (element: HTMLElement): boolean => {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };

  // 初始化图表的函数
  const initChart = () => {
    if (!chartRef.current) return;

    // 检查DOM元素是否有有效尺寸
    if (!checkDOMSize(chartRef.current)) {
      console.warn('DOM元素尺寸为0，延迟初始化ECharts');
      // 如果尺寸为0，延迟重试
      setTimeout(initChart, 200);
      return;
    }

    // 如果图表已经初始化，先销毁
    if (chartInstance.current) {
      chartInstance.current.dispose();
    }

    // 初始化图表
    chartInstance.current = echarts.init(chartRef.current);

    const option = {
      // 动画配置
      animation: true,
      animationDuration: 1500,
      animationEasing: 'cubicInOut' as const,
      animationDelay: 0,
      animationDurationUpdate: 1000,
      animationEasingUpdate: 'cubicInOut' as const,
      animationDelayUpdate: 0,

      title: {
        text: '编程语言热度趋势',
        left: 'center',
        textStyle: {
          color: '#333',
          fontSize: 16
        }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#6a7985'
          }
        }
      },
      legend: {
        data: ['JavaScript', 'Python', 'Java', 'TypeScript', 'C#'],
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
          boundaryGap: false,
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
            color: '#666',
            formatter: '{value}%'
          }
        }
      ],
      series: [
        {
          name: 'JavaScript',
          type: 'line',
          smooth: true,
          lineStyle: {
            width: 3
          },
          areaStyle: {
            opacity: 0.3
          },
          emphasis: {
            focus: 'series'
          },
          data: data.javascript,
          itemStyle: {
            color: '#F7DF1E'
          },
          // 单独的动画配置
          animation: true,
          animationDelay: function (idx: number) {
            return idx * 50;
          }
        },
        {
          name: 'Python',
          type: 'line',
          smooth: true,
          lineStyle: {
            width: 3
          },
          areaStyle: {
            opacity: 0.3
          },
          emphasis: {
            focus: 'series'
          },
          data: data.python,
          itemStyle: {
            color: '#3776AB'
          },
          // 单独的动画配置
          animation: true,
          animationDelay: function (idx: number) {
            return idx * 50 + 200;
          }
        },
        {
          name: 'Java',
          type: 'line',
          smooth: true,
          lineStyle: {
            width: 3
          },
          areaStyle: {
            opacity: 0.3
          },
          emphasis: {
            focus: 'series'
          },
          data: data.java,
          itemStyle: {
            color: '#ED8B00'
          },
          // 单独的动画配置
          animation: true,
          animationDelay: function (idx: number) {
            return idx * 50 + 400;
          }
        },
        {
          name: 'TypeScript',
          type: 'line',
          smooth: true,
          lineStyle: {
            width: 3
          },
          areaStyle: {
            opacity: 0.3
          },
          emphasis: {
            focus: 'series'
          },
          data: data.typescript,
          itemStyle: {
            color: '#3178C6'
          },
          // 单独的动画配置
          animation: true,
          animationDelay: function (idx: number) {
            return idx * 50 + 600;
          }
        },
        {
          name: 'C#',
          type: 'line',
          smooth: true,
          lineStyle: {
            width: 3
          },
          areaStyle: {
            opacity: 0.3
          },
          emphasis: {
            focus: 'series'
          },
          data: data.csharp,
          itemStyle: {
            color: '#239120'
          },
          // 单独的动画配置
          animation: true,
          animationDelay: function (idx: number) {
            return idx * 50 + 800;
          }
        }
      ]
    };

    chartInstance.current.setOption(option);

    // 响应式处理
    const handleResize = () => {
      if (chartInstance.current) {
        chartInstance.current.resize();
      }
    };

    window.addEventListener('resize', handleResize);

    // 使用ResizeObserver监听容器大小变化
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
    // 使用setTimeout确保DOM完全渲染后再初始化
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

  // 当数据更新时，使用 setOption 更新图表数据，触发动画
  useEffect(() => {
    if (chartInstance.current && data) {
      const updateOption = {
        animation: true,
        animationDuration: 1000,
        animationEasing: 'cubicInOut' as const,
        series: [
          {
            data: data.javascript
          },
          {
            data: data.python
          },
          {
            data: data.java
          },
          {
            data: data.typescript
          },
          {
            data: data.csharp
          }
        ]
      };

      // 使用 setOption 更新数据，触发动画
      chartInstance.current.setOption(updateOption);
    }
  }, [data]);

  return (
    <div
      ref={ chartRef }
      style={ {
        width: '100%',
        height: '400px',
        minHeight: '300px',
        minWidth: '300px',
        boxSizing: 'border-box',
        overflow: 'hidden'
      } }
    />
  );
};

export default LineChart; 