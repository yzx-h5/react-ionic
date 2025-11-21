import { CityInfo } from '@/types/Geolocation';


export interface WeatherConfig {
  host: string;
  apiKey: string;
  defaultLocation: string;
}


export interface CachedLocation {
  type: 'city' | 'coords';
  data: CityInfo | { latitude: number; longitude: number };
  timestamp: number;
}


export interface LocationAccuracyDetection {
  coords: { latitude: number; longitude: number };
  isLikelyNetworkLocation: boolean;
  suggestion: string;
}


export interface UserLocationWeatherWithDetection {
  weather: any;
  locationInfo: LocationAccuracyDetection | null;
  needsManualSelection: boolean;
}
