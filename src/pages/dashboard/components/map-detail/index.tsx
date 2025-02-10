import React from 'react';
import { get } from 'lodash';
import { store } from '@/redux/store';

import './index.scss';
import Map from '@/components/map';

const MapDetail: React.FC<any> = (props) => {
  const securityJsCode = get(store.getState(), 'config.securityJsCode');
  const mapKey = get(store.getState(), 'config.mapKey');
  return (
    <div className='ion-padding map-body'>
      <Map
        className='custom-map'
        zoom={ 6 }
        securityJsCode={ securityJsCode }
        mapKey={ mapKey }
        center={ [113.857526, 22.581189] }
      />
    </div>
  );
};

export default MapDetail;
