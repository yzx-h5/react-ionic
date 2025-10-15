import { CityInfo } from '@/utils/geolocation';

/**
 * 天气API配置接口
 */
export interface WeatherConfig {
  host: string;
  apiKey: string;
  defaultLocation: string;
}

/**
 * 缓存的位置信息接口
 */
export interface CachedLocation {
  type: 'city' | 'coords';
  data: CityInfo | { latitude: number; longitude: number };
  timestamp: number;
}

/**
 * 位置精度检测结果接口
 */
export interface LocationAccuracyDetection {
  coords: { latitude: number; longitude: number };
  isLikelyNetworkLocation: boolean;
  suggestion: string;
}

/**
 * 用户位置天气检测结果接口
 */
export interface UserLocationWeatherWithDetection {
  weather: any;
  locationInfo: LocationAccuracyDetection | null;
  needsManualSelection: boolean;
}
