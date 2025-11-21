import axios from 'axios';
import config from '@/config';
import { CityInfo } from '@/types/Geolocation';
import { getUserLocation } from '@/utils/geolocation';
import { WeatherConfig, CachedLocation, LocationAccuracyDetection, UserLocationWeatherWithDetection } from '@/types/Weather';

const getWeatherConfig = (): WeatherConfig => {
  const host = config.weatherApiHost?.startsWith('https://') 
    ? config.weatherApiHost 
    : `https://${config.weatherApiHost}`;

  return {
    host,
    apiKey: config.weatherApiKey,
    defaultLocation: config.weatherLocation
  };
};

const createRequestConfig = (params: Record<string, string | number> = {}) => {
  const { apiKey } = getWeatherConfig();
  
  return {
    headers: {
      'X-QW-Api-Key': apiKey,
    },
    params: {
      lang: 'zh',
      ...params
    },
    timeout: 10000,
  };
};

const buildApiUrl = (path: string): string => {
  
  if (import.meta.env.DEV) {
    return `/weather-api${path}`;
  }
  
  
  const { host } = getWeatherConfig();
  return `${host}${path}`;
};

const handleApiResponse = (response: any) => {
  if (response.data?.code === '200') {
    return response.data;
  } else {
    const errorCode = response.data?.code || 'Unknown';
    throw new Error(`Weather API Error [${errorCode}]: ${response.data?.message || 'Unknown error'}`);
  }
};


const getCachedLocation = (): CachedLocation | null => {
  try {
    const cached = localStorage.getItem(config.weatherCacheKey);
    if (!cached) return null;
    
    const cachedData: CachedLocation = JSON.parse(cached);
    const now = Date.now();
    
    if (now - cachedData.timestamp > config.weatherCacheExpiry) {
      localStorage.removeItem(config.weatherCacheKey);
      return null;
    }
    
    return cachedData;
  } catch (error) {
    console.error('Failed to get cached location:', error);
    return null;
  }
};

const setCachedLocation = (location: CachedLocation) => {
  try {
    localStorage.setItem(config.weatherCacheKey, JSON.stringify(location));
  } catch (error) {
    console.error('Failed to cache location:', error);
  }
};

const clearCachedLocation = () => {
  try {
    localStorage.removeItem(config.weatherCacheKey);
  } catch (error) {
    console.error('Failed to clear cached location:', error);
  }
};

export const getCurrentWeather = async (location?: string) => {
  try {
    const targetLocation = location || config.weatherLocation;
    const url = buildApiUrl('/v7/weather/now');
    const requestConfig = createRequestConfig({ location: targetLocation });
    
    const response = await axios.get(url, requestConfig);
    return handleApiResponse(response);
  } catch (error) {
    console.error('Get current weather failed:', error);
    throw error;
  }
};

export const getWeatherForecast = async (location?: string) => {
  try {
    const targetLocation = location || config.weatherLocation;
    const url = buildApiUrl('/v7/weather/7d');
    const requestConfig = createRequestConfig({ location: targetLocation });
    
    const response = await axios.get(url, requestConfig);
    return handleApiResponse(response);
  } catch (error) {
    console.error('Get weather forecast failed:', error);
    throw error;
  }
};

export const getHourlyWeatherForecast = async (location?: string, hours: '24h' | '72h' | '168h' = '24h') => {
  try {
    const targetLocation = location || config.weatherLocation;
    const url = buildApiUrl(`/v7/weather/${hours}`);
    const requestConfig = createRequestConfig({ location: targetLocation });
    
    const response = await axios.get(url, requestConfig);
    return handleApiResponse(response);
  } catch (error) {
    console.error('Get hourly weather forecast failed:', error);
    throw error;
  }
};

export const searchCity = async (query: string): Promise<CityInfo[]> => {
  try {
    if (!query || query.trim().length < 2) {
      return [];
    }
    
    const url = buildApiUrl('/geo/v2/city/lookup');
    const requestConfig = createRequestConfig({ location: query.trim() });
    
    const response = await axios.get(url, requestConfig);
    const data = handleApiResponse(response);
    
    if (data.location && Array.isArray(data.location)) {
      return data.location.map((item: any) => ({
        name: item.name,
        id: item.id,
        country: item.country,
        province: item.adm1,
        lat: item.lat,
        lon: item.lon
      }));
    }
    
    return [];
  } catch (error) {
    console.error('Search city failed:', error);
    return [];
  }
};

export const getWeatherByLocation = async (latitude: number, longitude: number) => {
  try {
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      throw new Error('Invalid coordinates');
    }
    
    
    let locationString = `${longitude.toFixed(4)},${latitude.toFixed(4)}`;
    
    try {
      const result = await getCurrentWeather(locationString);
      
      setCachedLocation({
        type: 'coords',
        data: { latitude, longitude },
        timestamp: Date.now()
      });
      return result;
    } catch (error: any) {
      
      locationString = `${latitude.toFixed(4)},${longitude.toFixed(4)}`;
      const result = await getCurrentWeather(locationString);
      
      setCachedLocation({
        type: 'coords',
        data: { latitude, longitude },
        timestamp: Date.now()
      });
      return result;
    }
  } catch (error) {
    console.error('Get weather by location failed:', error);
    throw error;
  }
};

export const getHourlyWeatherByLocation = async (latitude: number, longitude: number, hours: '24h' | '72h' | '168h' = '24h') => {
  try {
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      throw new Error('Invalid coordinates');
    }
    
    
    let locationString = `${longitude.toFixed(4)},${latitude.toFixed(4)}`;
    
    try {
      const result = await getHourlyWeatherForecast(locationString, hours);
      return result;
    } catch (error: any) {
      
      locationString = `${latitude.toFixed(4)},${longitude.toFixed(4)}`;
      const result = await getHourlyWeatherForecast(locationString, hours);
      return result;
    }
  } catch (error) {
    console.error('Get hourly weather by location failed:', error);
    throw error;
  }
};

export const getWeatherByCity = async (city: CityInfo) => {
  try {
    if (!city) {
      throw new Error('City info required');
    }
    
    const location = city.id || `${city.lat},${city.lon}`;
    const result = await getCurrentWeather(location);
    
    
    setCachedLocation({
      type: 'city',
      data: city,
      timestamp: Date.now()
    });
    
    return result;
  } catch (error) {
    console.error(`Get weather for ${city.name} failed:`, error);
    throw error;
  }
};

export const getHourlyWeatherByCity = async (city: CityInfo, hours: '24h' | '72h' | '168h' = '24h') => {
  try {
    if (!city) {
      throw new Error('City info required');
    }
    
    const location = city.id || `${city.lat},${city.lon}`;
    const result = await getHourlyWeatherForecast(location, hours);
    
    return result;
  } catch (error) {
    console.error(`Get hourly weather for ${city.name} failed:`, error);
    throw error;
  }
};

export const getUserLocationWeather = async () => {
  try {
    const coords = await getUserLocation();
    return await getWeatherByLocation(coords.latitude, coords.longitude);
  } catch (error) {
    console.error('Get user location weather failed:', error);
    return await getCurrentWeather();
  }
};


export const getCachedWeather = async () => {
  try {
    const cached = getCachedLocation();
    if (!cached) {
      return await getCurrentWeather();
    }
    
    if (cached.type === 'city') {
      const city = cached.data as CityInfo;
      return await getWeatherByCity(city);
    } else {
      const coords = cached.data as { latitude: number; longitude: number };
      return await getWeatherByLocation(coords.latitude, coords.longitude);
    }
  } catch (error) {
    console.error('Get cached weather failed:', error);
    return await getCurrentWeather();
  }
};


export const clearWeatherCache = () => {
  clearCachedLocation();
};


export const detectLocationAccuracy = async (): Promise<LocationAccuracyDetection> => {
  try {
    const coords = await getUserLocation();
    
    
    const isNetworkLocation = {
      
      shanghai: coords.latitude >= 31.0 && coords.latitude <= 31.5 && 
                coords.longitude >= 121.0 && coords.longitude <= 122.0,
      
      
      beijing: coords.latitude >= 39.5 && coords.latitude <= 40.3 && 
               coords.longitude >= 116.0 && coords.longitude <= 117.0,
      
      
    };
    
    const isLikelyNetworkLocation = Object.values(isNetworkLocation).some(Boolean);
    
    return {
      coords,
      isLikelyNetworkLocation,
      suggestion: isLikelyNetworkLocation ? 
        '检测到您的定位可能不够精确，建议手动选择所在城市以获得更准确的天气信息' : 
        '定位看起来比较准确'
    };
  } catch (error) {
    throw error;
  }
};


export const getUserLocationWeatherWithDetection = async (): Promise<UserLocationWeatherWithDetection> => {
  try {
    const detection = await detectLocationAccuracy();
    const weather = await getWeatherByLocation(detection.coords.latitude, detection.coords.longitude);
    
    return {
      weather,
      locationInfo: detection,
      needsManualSelection: detection.isLikelyNetworkLocation
    };
  } catch (error) {
    console.error('Get user location weather with detection failed:', error);
    return {
      weather: await getCurrentWeather(),
      locationInfo: null,
      needsManualSelection: true
    };
  }
}; 