import { HourlyWeatherData } from '@/types/WeatherChart';

export type DisplayMode = 'temp' | 'humidity' | 'wind';

export type TranslateFunction = (key: string, options?: Record<string, any>) => string;

export interface BuildChartOptionParams {
  hourlyData: HourlyWeatherData[];
  hours: '24h' | '72h' | '168h';
  displayMode: DisplayMode;
  isModalView?: boolean;
  formatTime: (timeString: string) => string;
  formatMonthDay: (timeString: string) => string;
  getDisplayCount: (isModalView?: boolean) => number;
  t: TranslateFunction;
}

