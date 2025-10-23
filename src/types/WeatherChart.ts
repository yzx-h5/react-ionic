import { CityInfo } from '@/types/Geolocation';

export interface HourlyWeatherData {
  fxTime: string;
  temp: string;
  icon: string;
  text: string;
  wind360: string;
  windDir: string;
  windScale: string;
  windSpeed: string;
  humidity: string;
  pop: string;
  precip: string;
  pressure: string;
  cloud: string;
  dew: string;
}

export interface HourlyWeatherResponse {
  code: string;
  updateTime: string;
  fxLink: string;
  hourly: HourlyWeatherData[];
}

export interface WeatherHourlyChartProps {
  currentCity?: CityInfo;
  userLocation?: { latitude: number; longitude: number };
}

export interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  icon: string;
  humidity: number;
  visibility: number;
  windSpeed: number;
  windDirection: string;
  updateTime: string;
  pressure?: number;
  uvIndex?: number;
  sunrise?: string;
  sunset?: string;
  feelsLike?: number;
  precip?: number;
  cloud?: number;
  dew?: number;
  // 新增的实际API参数
  obsTime?: string;
  temp?: string;
  text?: string;
  wind360?: string;
  windDir?: string;
  windScale?: string;
  vis?: number;
}

export interface WeatherCardProps {
  weatherData?: WeatherData;
  loading?: boolean;
  error?: string;
  currentCity?: CityInfo;
  userLocation?: { latitude: number; longitude: number };
  onCityChange?: (city: CityInfo) => void;
  onLocationRequest?: () => void;
}