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
        zoom={ 11 }
        securityJsCode={ securityJsCode }
        mapKey={ mapKey }
      />
    </div>
  );
};

export default MapDetail;
