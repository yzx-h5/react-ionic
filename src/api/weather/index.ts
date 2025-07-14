import axios from 'axios';
import { get } from 'lodash';
import { store } from '@/redux/store';
import config from '@/config';
import { CityInfo, getUserLocation, reverseGeocode, getCompleteLocationInfo } from '@/utils/geolocation';

/**
 * 和风天气API配置
 * 根据官方文档规范构建API请求
 */
interface WeatherConfig {
  /** API Host - 开发者的API Host，需要在控制台-设置中查看 */
  host: string;
  /** API Key - 用于身份认证 */
  apiKey: string;
  /** 默认位置 */
  defaultLocation: string;
}

/**
 * 获取天气API配置
 * 确保使用HTTPS协议和正确的API Host
 */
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

/**
 * 位置缓存键名
 */
const LOCATION_CACHE_KEY = 'weather_location_cache';
const LOCATION_CACHE_EXPIRY_KEY = 'weather_location_cache_expiry';

/**
 * 位置缓存接口
 */
export interface LocationCache {
  location: string;
  cityInfo?: CityInfo;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  timestamp: number;
  source: 'geolocation' | 'city' | 'default';
}

/**
 * 缓存过期时间（毫秒）- 5分钟
 */
const CACHE_EXPIRY_TIME = 5 * 60 * 1000;

/**
 * 保存位置缓存
 */
const saveLocationCache = (locationData: LocationCache): void => {
  try {
    const expiryTime = Date.now() + CACHE_EXPIRY_TIME;
    localStorage.setItem(LOCATION_CACHE_KEY, JSON.stringify(locationData));
    localStorage.setItem(LOCATION_CACHE_EXPIRY_KEY, expiryTime.toString());
    console.log('🔄 位置缓存已保存:', locationData);
  } catch (error) {
    console.error('❌ 保存位置缓存失败:', error);
  }
};

/**
 * 获取位置缓存
 */
const getLocationCache = (): LocationCache | null => {
  try {
    const cachedData = localStorage.getItem(LOCATION_CACHE_KEY);
    const expiryTime = localStorage.getItem(LOCATION_CACHE_EXPIRY_KEY);
    
    if (!cachedData || !expiryTime) {
      return null;
    }
    
    // 检查是否过期
    if (Date.now() > parseInt(expiryTime)) {
      clearLocationCache();
      return null;
    }
    
    const locationData = JSON.parse(cachedData);
    console.log('✅ 使用缓存位置:', locationData);
    return locationData;
  } catch (error) {
    console.error('❌ 获取位置缓存失败:', error);
    return null;
  }
};

/**
 * 清除位置缓存
 */
const clearLocationCache = (): void => {
  try {
    localStorage.removeItem(LOCATION_CACHE_KEY);
    localStorage.removeItem(LOCATION_CACHE_EXPIRY_KEY);
    console.log('🗑️ 位置缓存已清除');
  } catch (error) {
    console.error('❌ 清除位置缓存失败:', error);
  }
};

/**
 * 智能获取当前位置
 * 优先级：1. 当前地理位置 2. 缓存位置 3. 默认位置
 */
const getSmartLocation = async (): Promise<LocationCache> => {
  try {
    // 1. 优先获取当前地理位置
    console.log('🎯 正在获取当前地理位置...');
    const locationInfo = await getCompleteLocationInfo();
    
    const locationData: LocationCache = {
      location: locationInfo.locationId,
      coordinates: {
        latitude: locationInfo.latitude,
        longitude: locationInfo.longitude
      },
      cityInfo: {
        name: locationInfo.city,
        id: locationInfo.locationId,
        country: locationInfo.country,
        province: locationInfo.province,
        lat: locationInfo.latitude.toString(),
        lon: locationInfo.longitude.toString()
      },
      timestamp: Date.now(),
      source: 'geolocation'
    };
    
    // 保存到缓存
    saveLocationCache(locationData);
    console.log('✅ 成功获取当前地理位置:', locationInfo.city);
    return locationData;
    
  } catch (error) {
    console.warn('⚠️ 获取地理位置失败，尝试使用缓存:', error);
    
    // 2. 使用缓存位置
    const cachedLocation = getLocationCache();
    if (cachedLocation) {
      console.log('✅ 使用缓存位置:', cachedLocation);
      return cachedLocation;
    }
    
    // 3. 使用默认位置
    console.log('📍 使用默认位置');
    const { defaultLocation } = getWeatherConfig();
    const defaultLocationData: LocationCache = {
      location: defaultLocation,
      timestamp: Date.now(),
      source: 'default'
    };
    
    // 保存默认位置到缓存
    saveLocationCache(defaultLocationData);
    return defaultLocationData;
  }
};

/**
 * 根据城市信息更新缓存
 */
const updateLocationCacheByCity = (city: CityInfo): void => {
  const locationData: LocationCache = {
    location: city.id || `${city.lat},${city.lon}`,
    cityInfo: city,
    coordinates: {
      latitude: parseFloat(city.lat),
      longitude: parseFloat(city.lon)
    },
    timestamp: Date.now(),
    source: 'city'
  };
  
  saveLocationCache(locationData);
};

/**
 * 构建完整的API请求URL
 * 格式：https://{host}{path}?{queryParams}
 */
const buildApiUrl = (path: string, params: Record<string, string | number> = {}): string => {
  const { host } = getWeatherConfig();
  const url = new URL(path, host);
  
  // 添加查询参数
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, String(value));
  });
  
  return url.toString();
};

/**
 * 创建带身份认证的请求配置
 * 使用 X-QW-Api-Key 头部进行API KEY认证
 */
const createRequestConfig = (params: Record<string, string | number> = {}) => {
  const { apiKey } = getWeatherConfig();
  
  return {
    headers: {
      'X-QW-Api-Key': apiKey,
      'Accept-Encoding': 'gzip', // 支持Gzip压缩
    },
    params: {
      lang: 'zh', // 默认中文
      ...params
    },
    timeout: 10000, // 10秒超时
    decompress: true // 自动解压Gzip
  };
};

/**
 * 处理API响应
 * 检查响应状态码并处理错误
 */
const handleApiResponse = (response: any, apiName: string) => {
  if (response.data?.code === '200') {
    console.log(`✅ ${apiName} 调用成功`);
    return response.data;
  } else {
    const errorCode = response.data?.code || 'Unknown';
    console.error(`❌ ${apiName} 返回错误状态:`, errorCode);
    throw new Error(`天气API错误 [${errorCode}]: ${response.data?.message || '未知错误'}`);
  }
};

/**
 * 处理API请求错误
 * 提供详细的错误信息和解决建议
 */
const handleApiError = (error: any, apiName: string) => {
  console.error(`❌ ${apiName} 请求失败:`, error);
  
  if (error.response) {
    // 服务器响应错误
    const { status, data } = error.response;
    console.error(`HTTP ${status}:`, data);
    
    if (status === 403) {
      console.error('🔑 身份认证失败，可能原因：');
      console.error('1. API Key 无效或过期');
      console.error('2. API Host 配置错误');
      console.error('3. 超过API调用限制');
      console.error('4. 未配置个人API Host（新系统要求）');
      console.error('📖 请参考 WEATHER_API_CONFIG.md 了解配置方法');
    } else if (status === 401) {
      console.error('🔑 API Key 认证失败');
    } else if (status === 429) {
      console.error('⏰ API 调用频率超限');
    }
  } else if (error.request) {
    // 网络请求失败
    console.error('🌐 网络请求失败:', error.message);
  } else {
    // 其他错误
    console.error('⚠️ 未知错误:', error.message);
  }
  
  throw error;
};

/**
 * 获取实时天气（增强版）
 * 优先获取当前地址，支持智能缓存
 */
export const getCurrentWeather = async (location?: string) => {
  try {
    let targetLocation: string;
    
    if (location) {
      // 使用指定位置
      targetLocation = location;
    } else {
      // 智能获取位置
      const smartLocation = await getSmartLocation();
      targetLocation = smartLocation.location;
    }
    
    const url = buildApiUrl('/v7/weather/now');
    const requestConfig = createRequestConfig({
      location: targetLocation
    });
    
    console.log('🌤️ 获取实时天气:', targetLocation);
    
    const response = await axios.get(url, requestConfig);
    return handleApiResponse(response, '实时天气');
    
  } catch (error) {
    handleApiError(error, '实时天气');
  }
};

/**
 * 获取7天天气预报（增强版）
 * 优先获取当前地址，支持智能缓存
 */
export const getWeatherForecast = async (location?: string) => {
  try {
    let targetLocation: string;
    
    if (location) {
      // 使用指定位置
      targetLocation = location;
    } else {
      // 智能获取位置
      const smartLocation = await getSmartLocation();
      targetLocation = smartLocation.location;
    }
    
    const url = buildApiUrl('/v7/weather/7d');
    const requestConfig = createRequestConfig({
      location: targetLocation
    });
    
    console.log('📅 获取7天预报:', targetLocation);
    
    const response = await axios.get(url, requestConfig);
    return handleApiResponse(response, '7天天气预报');
    
  } catch (error) {
    handleApiError(error, '7天天气预报');
  }
};

/**
 * 城市搜索
 * API端点：/v2/city/lookup
 */
export const searchCity = async (query: string): Promise<CityInfo[]> => {
  try {
    if (!query || query.trim().length < 2) {
      throw new Error('搜索关键词至少需要2个字符');
    }
    
    const url = buildApiUrl('/v2/city/lookup');
    const requestConfig = createRequestConfig({
      location: query.trim()
    });
    
    console.log('🔍 搜索城市:', query);
    
    const response = await axios.get(url, requestConfig);
    const data = handleApiResponse(response, '城市搜索');
    
    // 转换为标准格式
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
    handleApiError(error, '城市搜索');
    return [];
  }
};

/**
 * 根据地理位置获取天气（增强版）
 * 自动更新缓存
 */
export const getWeatherByLocation = async (latitude: number, longitude: number) => {
  try {
    // 验证坐标有效性
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      throw new Error('无效的地理坐标');
    }
    
    // 获取位置信息并更新缓存
    try {
      const locationInfo = await reverseGeocode(latitude, longitude);
      const locationData: LocationCache = {
        location: locationInfo.locationId,
        coordinates: {
          latitude: locationInfo.latitude,
          longitude: locationInfo.longitude
        },
        cityInfo: {
          name: locationInfo.city,
          id: locationInfo.locationId,
          country: locationInfo.country,
          province: locationInfo.province,
          lat: locationInfo.latitude.toString(),
          lon: locationInfo.longitude.toString()
        },
        timestamp: Date.now(),
        source: 'geolocation'
      };
      
      saveLocationCache(locationData);
    } catch (error) {
      console.warn('⚠️ 逆地理编码失败，仅使用坐标:', error);
    }
    
    const locationString = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
    console.log('📍 根据地理位置获取天气:', locationString);
    
    return await getCurrentWeather(locationString);
    
  } catch (error) {
    console.error('📍 地理位置天气获取失败，使用智能位置');
    return await getCurrentWeather();
  }
};

/**
 * 根据城市信息获取天气（增强版）
 * 自动更新缓存
 */
export const getWeatherByCity = async (city: CityInfo) => {
  try {
    if (!city) {
      throw new Error('城市信息不能为空');
    }
    
    // 更新位置缓存
    updateLocationCacheByCity(city);
    
    // 优先使用城市ID，如果没有则使用经纬度
    const location = city.id || `${city.lat},${city.lon}`;
    console.log('🏙️ 根据城市获取天气:', city.name, location);
    
    return await getCurrentWeather(location);
    
  } catch (error) {
    console.error(`🏙️ 获取${city.name}天气失败:`, error);
    throw error;
  }
};

/**
 * 获取热门城市天气
 * 批量获取多个城市的天气信息
 */
export const getPopularCitiesWeather = async (): Promise<Array<{city: CityInfo, weather: any}>> => {
  const popularCities: CityInfo[] = [
    { name: '北京', id: '101010100', country: '中国', province: '北京', lat: '39.90', lon: '116.40' },
    { name: '上海', id: '101020100', country: '中国', province: '上海', lat: '31.23', lon: '121.47' },
    { name: '广州', id: '101280101', country: '中国', province: '广东', lat: '23.13', lon: '113.26' },
    { name: '深圳', id: '101280601', country: '中国', province: '广东', lat: '22.55', lon: '114.07' },
    { name: '杭州', id: '101210101', country: '中国', province: '浙江', lat: '30.27', lon: '120.15' }
  ];
  
  try {
    console.log('🌍 获取热门城市天气数据');
    
    const weatherPromises = popularCities.map(async (city) => {
      try {
        const weather = await getWeatherByCity(city);
        return { city, weather };
      } catch (error) {
        console.error(`❌ 获取${city.name}天气失败:`, error);
        return { city, weather: null };
      }
    });
    
    const results = await Promise.all(weatherPromises);
    const successCount = results.filter(r => r.weather !== null).length;
    
    console.log(`✅ 热门城市天气获取完成: ${successCount}/${popularCities.length}`);
    return results;
    
  } catch (error) {
    console.error('❌ 获取热门城市天气失败:', error);
    throw error;
  }
};

/**
 * 检查API配置状态
 * 用于诊断配置问题
 */
export const checkApiConfig = () => {
  const weatherConfig = getWeatherConfig();
  return weatherConfig;
};

/**
 * 刷新当前位置天气
 * 强制重新获取地理位置并更新缓存
 */
export const refreshCurrentLocationWeather = async () => {
  try {
    console.log('🔄 强制刷新当前位置天气');
    
    // 清除缓存
    clearLocationCache();
    
    // 重新获取地理位置
    const coords = await getUserLocation();
    return await getWeatherByLocation(coords.latitude, coords.longitude);
    
  } catch (error) {
    console.error('❌ 刷新当前位置天气失败:', error);
    throw error;
  }
};

/**
 * 获取缓存的位置信息
 */
export const getCachedLocationInfo = (): LocationCache | null => {
  return getLocationCache();
};

/**
 * 清除所有位置缓存
 */
export const clearAllLocationCache = (): void => {
  clearLocationCache();
}; 