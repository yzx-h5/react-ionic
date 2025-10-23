/**
 * 地理位置信息接口
 */
export interface LocationInfo {
  latitude: number;
  longitude: number;
  city: string;
  province: string;
  country: string;
  locationId: string;
}

/**
 * 城市信息接口
 */
export interface CityInfo {
  name: string;
  id: string;
  country: string;
  province: string;
  city?: string; // 地级市（如桂林市、南京市等）
  lat: string;
  lon: string;
}

