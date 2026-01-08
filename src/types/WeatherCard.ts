import { CityInfo, LocationInfo } from '@/types/Geolocation';

export interface WeatherCardProps {
  onCityUpdate?: (city: CityInfo | null) => void;
  onLocationUpdate?: (location: LocationInfo | null) => void;
}

