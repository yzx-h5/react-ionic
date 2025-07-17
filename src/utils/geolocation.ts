interface LocationInfo {
  latitude: number;
  longitude: number;
  city: string;
  province: string;
  country: string;
  locationId: string;
}

interface CityInfo {
  name: string;
  id: string;
  country: string;
  province: string;
  city?: string; // 地级市（如桂林市、南京市等）
  lat: string;
  lon: string;
}

/**
 * 获取用户地理位置
 */
export const getUserLocation = (): Promise<{ latitude: number; longitude: number }> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('浏览器不支持地理位置API'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },
      (error) => {
        let errorMessage = '获取位置失败';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = '用户拒绝了地理位置请求';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = '位置信息不可用';
            break;
          case error.TIMEOUT:
            errorMessage = '获取位置超时';
            break;
        }
        reject(new Error(errorMessage));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5分钟缓存
      }
    );
  });
};

/**
 * 逆地理编码 - 根据经纬度获取城市信息
 */
export const reverseGeocode = async (latitude: number, longitude: number): Promise<LocationInfo> => {
  try {
    // 使用免费的OpenStreetMap Nominatim服务
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1&accept-language=zh-CN`,
      {
        headers: {
          'User-Agent': 'ReactIonic-WeatherApp'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error('地理编码请求失败');
    }
    
    const data = await response.json();
    
    if (data && data.address) {
      const address = data.address;
      const city = address.city || address.town || address.village || address.county || '未知城市';
      const province = address.state || address.province || '未知省份';
      const country = address.country || '未知国家';
      
      return {
        latitude,
        longitude,
        city,
        province,
        country,
        locationId: `${longitude.toFixed(4)},${latitude.toFixed(4)}`
      };
    } else {
      throw new Error('地理编码失败');
    }
  } catch (error) {
    // 如果API调用失败，尝试根据经纬度推测大致位置
    console.error('逆地理编码失败，使用地理位置推测:', error);
    
    // 简单的地理位置推测（基于经纬度范围）
    let city = '未知城市';
    let province = '未知省份';
    let country = '中国';
    
    // 中国主要城市的大致经纬度范围
    if (latitude >= 39.4 && latitude <= 41.6 && longitude >= 115.7 && longitude <= 117.4) {
      city = '北京';
      province = '北京';
    } else if (latitude >= 30.4 && latitude <= 31.9 && longitude >= 120.9 && longitude <= 122.0) {
      city = '上海';
      province = '上海';
    } else if (latitude >= 22.4 && latitude <= 23.9 && longitude >= 113.0 && longitude <= 114.8) {
      city = '广州';
      province = '广东';
    } else if (latitude >= 22.1 && latitude <= 22.9 && longitude >= 113.7 && longitude <= 114.6) {
      city = '深圳';
      province = '广东';
    } else if (latitude >= 29.8 && latitude <= 30.9 && longitude >= 119.7 && longitude <= 120.9) {
      city = '杭州';
      province = '浙江';
    } else if (latitude >= 30.1 && latitude <= 31.4 && longitude >= 103.6 && longitude <= 104.9) {
      city = '成都';
      province = '四川';
    }
    
    return {
      latitude,
      longitude,
      city,
      province,
      country,
      locationId: `${longitude.toFixed(4)},${latitude.toFixed(4)}`
    };
  }
};

/**
 * 根据经纬度获取和风天气的位置ID
 */
export const getLocationIdFromCoords = (latitude: number, longitude: number): string => {
  // 对于和风天气API，坐标格式为 "经度,纬度"
  return `${longitude.toFixed(4)},${latitude.toFixed(4)}`;
};

/**
 * 热门城市列表
 */
export const getPopularCities = (): CityInfo[] => {
  return [
    { name: '北京', id: '101010100', country: '中国', province: '北京', lat: '39.90', lon: '116.40' },
    { name: '上海', id: '101020100', country: '中国', province: '上海', lat: '31.23', lon: '121.47' },
    { name: '广州', id: '101280101', country: '中国', province: '广东', lat: '23.13', lon: '113.26' },
    { name: '深圳', id: '101280601', country: '中国', province: '广东', lat: '22.55', lon: '114.07' },
    { name: '杭州', id: '101210101', country: '中国', province: '浙江', lat: '30.27', lon: '120.15' },
    { name: '成都', id: '101270101', country: '中国', province: '四川', lat: '30.67', lon: '104.07' },
    { name: '重庆', id: '101040100', country: '中国', province: '重庆', lat: '29.57', lon: '106.55' },
    { name: '西安', id: '101110101', country: '中国', province: '陕西', lat: '34.27', lon: '108.93' },
    { name: '南京', id: '101190101', country: '中国', province: '江苏', lat: '32.05', lon: '118.78' },
    { name: '武汉', id: '101200101', country: '中国', province: '湖北', lat: '30.58', lon: '114.27' }
  ];
};

/**
 * 本地存储城市偏好
 */
export const saveCityPreference = (city: CityInfo): void => {
  localStorage.setItem('preferred-city', JSON.stringify(city));
};

/**
 * 获取城市偏好
 */
export const getCityPreference = (): CityInfo | null => {
  const saved = localStorage.getItem('preferred-city');
  return saved ? JSON.parse(saved) : null;
};

/**
 * 清除城市偏好
 */
export const clearCityPreference = (): void => {
  localStorage.removeItem('preferred-city');
};

/**
 * 获取完整的位置信息（包括地理位置和城市信息）
 */
export const getCompleteLocationInfo = async (): Promise<LocationInfo> => {
  try {
    const coords = await getUserLocation();
    return await reverseGeocode(coords.latitude, coords.longitude);
  } catch (error) {
    console.error('获取完整位置信息失败:', error);
    
    // 返回默认位置（北京）
    return {
      latitude: 39.90,
      longitude: 116.40,
      city: '北京',
      province: '北京',
      country: '中国',
      locationId: '101010100'
    };
  }
};

export type { LocationInfo, CityInfo }; 