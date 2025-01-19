import React, { useEffect, useRef } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import { MapProps } from '@/type/MapProps';
import './index.scss';

const Map: React.FC<MapProps> = ({ className, securityJsCode, mapKey, zoom = 5, center }) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  let map;
  useEffect(() => {
    window._AMapSecurityConfig = {
      securityJsCode,
    };
    AMapLoader.load({
      key: mapKey, // 申请好的 Web 端开发者 Key
      version: '2.0', // JSAPI 版本
      plugins: ['AMap.Scale', 'AMap.ToolBar', 'AMap.Driving'],
      AMapUI: {
        version: '1.1',
        plugins: []
      },
    })
      .then((AMap) => {
        if (mapContainerRef.current) {
          map = new AMap.Map(mapContainerRef.current, {
            viewMode: '3D',
            zoom,
            center,
          });
          let positionArr = [
            [109.987507, 24.974409]
          ];
          positionArr.push(center as any);
          for (let item of positionArr) {
            let marker = new AMap.Marker({
              position: [item[0], item[1]],
            });
            map.add(marker);
          }
        }
      })
      .catch((e) => {
        console.error('地图加载失败', e);
      });
  }, [securityJsCode, mapKey, zoom, center]);

  return <div ref={ mapContainerRef } className={ className } />;
};

export default Map;
