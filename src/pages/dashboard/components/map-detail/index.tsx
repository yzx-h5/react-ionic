import React, { useEffect, useRef, useState } from 'react';
import Map from '@/components/map';

import './index.scss';

const MapDetail: React.FC<any> = (props) => {
  return (
    <div className='ion-padding map-body'>
      <Map
        className='custom-map'
        zoom={ 6 }
        securityJsCode='560d69e779cf32dd0fc3711cf9b70c65'
        mapKey='edcf36a7d9e08f671f589877ff83f130'
        center={ [113.857526, 22.581189] }
      />
    </div>
  );
};

export default MapDetail;
