import React, { useEffect, useRef } from 'react';

import useAMap from '@/hooks/useAMap';
import { MapProps } from '@/type/MapProps';

const Map: React.FC<MapProps> = ({
  apiKey,
  center = [116.397428, 39.90923],
  zoom = 11,
  markers = [],
  className = '',
  loadingText = '地图加载中...',
  mapStyle = '3D',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapLoaded = useAMap(apiKey);

  useEffect(() => {
    if (mapLoaded && window.AMap && mapContainerRef.current) {
      const map = new window.AMap.Map(mapContainerRef.current, {
        center,
        zoom,
        viewMode: mapStyle,
      });
      markers.forEach(({ position, title }) => {
        new window.AMap.Marker({
          position,
          map,
          title,
        });
      });
    }
  }, [mapLoaded, center, zoom, markers]);

  if (!mapLoaded) {
    return <div>{ loadingText }</div>;
  }

  return (
    <div
      ref={ mapContainerRef }
      className={ className }
    />
  );
};

export default Map;
