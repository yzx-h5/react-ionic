import React, { useState, useEffect } from 'react';
import { get } from 'lodash';
import { store } from '@/redux/store';
import { IonButton, IonIcon, IonToast } from '@ionic/react';
import { locationOutline } from 'ionicons/icons';

import './index.scss';
import Map from '@/components/map';
import config from '@/config';

const MapDetail: React.FC<any> = (props) => {
  // 优先从 Redux store 获取配置，如果不存在则使用本地配置
  const securityJsCode = get(store.getState(), 'config.securityJsCode') || config.securityJsCode;
  const mapKey = get(store.getState(), 'config.mapKey') || config.mapKey;

  const [center, setCenter] = useState<[number, number] | undefined>(undefined);
  const [currentLocation, setCurrentLocation] = useState<[number, number] | undefined>(undefined);
  const [isLocating, setIsLocating] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // 获取浏览器定位
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setToastMessage('您的浏览器不支持定位功能');
      setShowToast(true);
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const location: [number, number] = [longitude, latitude]; // 高德地图使用经度在前，纬度在后的格式
        setCenter(location);
        setCurrentLocation(location);
        setToastMessage('定位成功！已将您的位置设为起点');
        setShowToast(true);
        setIsLocating(false);
      },
      (error) => {
        let message = '定位失败';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = '定位权限被拒绝，请允许浏览器访问位置信息';
            break;
          case error.POSITION_UNAVAILABLE:
            message = '位置信息不可用';
            break;
          case error.TIMEOUT:
            message = '定位超时';
            break;
          default:
            message = '定位失败，请重试';
            break;
        }
        setToastMessage(message);
        setShowToast(true);
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 600000 // 10分钟缓存
      }
    );
  };

  // 组件挂载时自动获取定位
  useEffect(() => {
    getCurrentLocation();
  }, []);

  return (
    <div className='ion-padding map-body'>
      <div className='map-controls'>
        <IonButton
          fill="outline"
          size="small"
          onClick={ getCurrentLocation }
          disabled={ isLocating }
        >
          <IonIcon icon={ locationOutline } slot="start" />
          { isLocating ? '定位中...' : '重新定位' }
        </IonButton>
      </div>

      <Map
        className='custom-map'
        zoom={ 15 }
        center={ center }
        currentLocation={ currentLocation }
        securityJsCode={ securityJsCode }
        mapKey={ mapKey }
      />

      <IonToast
        isOpen={ showToast }
        onDidDismiss={ () => setShowToast(false) }
        message={ toastMessage }
        duration={ 3000 }
        position="top"
      />
    </div>
  );
};

export default MapDetail;
