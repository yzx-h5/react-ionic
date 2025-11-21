
export interface LocationInfo {
  latitude: number;
  longitude: number;
  city: string;
  province: string;
  country: string;
  locationId: string;
}


export interface CityInfo {
  name: string;
  id: string;
  country: string;
  province: string;
  city?: string; 
  lat: string;
  lon: string;
}

