import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface LineChartProps {
  data: {
    dates: string[];
    users: number[];
    apis: number[];
    products: number[];
  };
}

const LineChart: React.FC<LineChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (chartRef.current) {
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
          text: '数据趋势',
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
              color: '#666'
            }
          }
        ],
        series: [
          {
            name: '用户数量',
            type: 'line',
            stack: '总量',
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
            data: data.users,
            itemStyle: {
              color: '#3880ff'
            },
            // 单独的动画配置
            animation: true,
            animationDelay: function (idx: number) {
              return idx * 50;
            }
          },
          {
            name: 'API数量',
            type: 'line',
            stack: '总量',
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
            data: data.apis,
            itemStyle: {
              color: '#3dc2ff'
            },
            // 单独的动画配置
            animation: true,
            animationDelay: function (idx: number) {
              return idx * 50 + 200;
            }
          },
          {
            name: '产品数量',
            type: 'line',
            stack: '总量',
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
            data: data.products,
            itemStyle: {
              color: '#2dd36f'
            },
            // 单独的动画配置
            animation: true,
            animationDelay: function (idx: number) {
              return idx * 50 + 400;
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

      // 强制重新渲染以确保宽度正确
      setTimeout(() => {
        if (chartInstance.current) {
          chartInstance.current.resize();
        }
      }, 100);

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
    }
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
            data: data.users
          },
          {
            data: data.apis
          },
          {
            data: data.products
          }
        ]
      };
      
      // 使用 setOption 更新数据，触发动画
      chartInstance.current.setOption(updateOption);
    }
  }, [data]);

  return (
    <div 
      ref={chartRef} 
      style={{ 
        width: '100%', 
        height: '400px',
        minHeight: '300px',
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}
    />
  );
};

export default LineChart; 