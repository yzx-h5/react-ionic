import React, { Suspense, useState } from 'react';
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonSpinner
} from '@ionic/react';
import { closeOutline } from 'ionicons/icons';
import WeatherCard from '@/components/weather-card';
import { CityInfo, LocationInfo } from '@/types/Geolocation';
import './index.scss';

const WeatherHourlyChart = React.lazy(() => import('@/components/weather-hourly-chart'));

interface WeatherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WeatherModal: React.FC<WeatherModalProps> = ({ isOpen, onClose }) => {
  const [currentCity, setCurrentCity] = useState<CityInfo | null>(null);
  const [locationInfo, setLocationInfo] = useState<LocationInfo | null>(null);

  const handleCityUpdate = (city: CityInfo | null) => {
    setCurrentCity(city);
    if (city) {
      setLocationInfo(null);
    }
  };

  const handleLocationUpdate = (location: LocationInfo | null) => {
    setLocationInfo(location);
    if (location) {
      setCurrentCity(null);
    }
  };

  return (
    <IonModal
      isOpen={isOpen}
      onDidDismiss={onClose}
      backdropDismiss={true}
      showBackdrop={true}
      canDismiss={true}
      breakpoints={[0, 1]}
      initialBreakpoint={1}
      className="weather-modal"
    >
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="end">
            <IonButton fill="clear" onClick={onClose}>
              <IonIcon icon={closeOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent scrollY={true} className="weather-modal-content">
        <IonGrid>
          <IonRow className="weather-modal-row">
            <IonCol size="12">
              <WeatherCard
                onCityUpdate={handleCityUpdate}
                onLocationUpdate={handleLocationUpdate}
              />
            </IonCol>
            <IonCol size="12">
              <Suspense
                fallback={(
                  <div className="weather-chart-loading">
                    <IonSpinner name="crescent" color="primary" />
                  </div>
                )}
              >
                <WeatherHourlyChart
                  currentCity={currentCity || undefined}
                  userLocation={locationInfo || undefined}
                />
              </Suspense>
            </IonCol>
          </IonRow>
        </IonGrid>
      </IonContent>
    </IonModal>
  );
};

export default WeatherModal;

