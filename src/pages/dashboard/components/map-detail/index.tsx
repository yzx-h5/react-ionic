import React, { useEffect, useRef, useState } from 'react';
import Map from '@/components/map';

import './index.scss';

const MapDetail: React.FC<any> = (props) => {

  return (
    <div className='ion-padding map-body'>
      <Map
        className='custom-map'
        apiKey='27b74c2b2a86a7080f513f651be1ffa1'
        center={ [116.397428, 39.90923] }
        zoom={ 12 }
        markers={ [
          { position: [116.397428, 39.90923], title: '标记 1' },
          { position: [116.407428, 39.91923], title: '标记 2' },
        ] }
        mapStyle='3d'
        draggable={ true }
        showZoomControl={ true }
        onMapClick={ (e) => console.log('地图点击事件:', e) }
        onMarkerClick={ (e, marker) => console.log('标记点击事件:', marker) }
      />
    </div>
  );
};

export default MapDetail;
