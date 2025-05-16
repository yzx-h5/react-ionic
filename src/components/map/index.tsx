import React, { useEffect, useRef } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import { MapProps } from '@/type/MapProps';
import './index.scss';

const Map: React.FC<MapProps> = ({ className, securityJsCode, mapKey, zoom, center }) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    window._AMapSecurityConfig = { securityJsCode };

    AMapLoader.load({
      key: mapKey, // 申请好的 Web 端 Key
      version: '2.0', // JSAPI 版本
      plugins: ['AMap.Scale', 'AMap.ToolBar', 'AMap.Driving'],
    })
      .then((AMap) => {
        if (!mapContainerRef.current) return;
        const map = new AMap.Map(mapContainerRef.current, {
          viewMode: '3D',
          zoom,
          center,
        });

        let start = [109.992017, 25.045511]; // 起点
        let end = [110.027692, 25.044891]; // 终点

        // 添加起点和终点标记
        const startMarker = new AMap.Marker({
          position: start,
          label: { content: '起点', offset: new AMap.Pixel(15, 10) },
        });
        const endMarker = new AMap.Marker({
          position: end,
          label: { content: '终点', offset: new AMap.Pixel(15, 10) },
        });

        map.add(startMarker);
        map.add(endMarker);

        // 创建驾车导航
        const driving = new AMap.Driving({
          map,
          showTraffic: true, // 显示实时交通情况
        });

        // 规划路线
        driving.search(start, end, (status: string, result: any) => {
          if (status === 'complete' && result.routes && result.routes.length > 0) {
            const route = result.routes[0];
            const distance = (route.distance / 1000).toFixed(2); // 转换为公里
            const duration = Math.ceil(route.time / 60); // 转换为分钟
            // 线路坐标
            const path = route.steps.flatMap((step: any) => step.path);
            if (path.length < 2) {
              console.error('路径数据不足，无法动画');
              return;
            }

            // 计算路径的中点
            const midPoint = path[Math.floor(path.length / 2)];

            // 创建动画路线
            const polyline = new AMap.Polyline({
              path,
              showDir: true, // 显示箭头方向
              strokeColor: '#28F', // 线路颜色
              strokeWeight: 5, // 线条粗细
              strokeOpacity: 0.8,
            });

            map.add(polyline);
            map.setFitView([polyline]);

            // 显示距离和时间信息
            const infoText = new AMap.Text({
              text: `🚗 距离：${distance} 公里<br> ⏱️ 预计时间：${duration} 分钟`,
              position: midPoint, // 将文本位置设置为路径中点
              style: {
                backgroundColor: 'rgba(0,0,0,0.7)',
                color: '#fff',
                padding: '5px',
                borderRadius: '5px'
              },
            });
            map.add(infoText);
          } else {
            console.error('路线规划失败', result);
          }
        });
      })
      .catch((e) => {
        console.error('地图加载失败', e);
      });
  }, [securityJsCode, mapKey, zoom, center]);

  return <div ref={ mapContainerRef } className={ className } style={ { width: '100%', height: '100%' } } />;
};

export default Map;
