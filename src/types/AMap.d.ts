// AMap 高德地图类型定义
declare namespace AMap {
  interface Location {
    lng: number;
    lat: number;
  }

  interface Geocode {
    location: Location;
    address?: string;
    [key: string]: unknown;
  }

  interface GeocodeResult {
    geocodes: Geocode[];
    [key: string]: unknown;
  }

  interface Tip {
    name: string;
    address?: string;
    location?: Location;
    [key: string]: unknown;
  }

  interface AutoCompleteResult {
    tips: Tip[];
    [key: string]: unknown;
  }

  interface RouteStep {
    path: Location[];
    [key: string]: unknown;
  }

  interface Route {
    steps: RouteStep[];
    distance?: number;
    duration?: number;
    [key: string]: unknown;
  }

  interface DrivingResult {
    routes: Route[];
    [key: string]: unknown;
  }

  interface ReGeocodeResult {
    regeocode: {
      addressComponent?: {
        city?: string;
        district?: string;
        [key: string]: unknown;
      };
      formattedAddress?: string;
      [key: string]: unknown;
    };
    [key: string]: unknown;
  }

  class Map {
    constructor(container: HTMLElement | string, options?: Record<string, unknown>);
    clearMap(): void;
    add(marker: Marker | Polyline): void;
    setCenter(location: Location | [number, number]): void;
    setZoom(zoom: number): void;
    [key: string]: unknown;
  }

  class Marker {
    constructor(options?: Record<string, unknown>);
    [key: string]: unknown;
  }

  class Polyline {
    constructor(options?: Record<string, unknown>);
    [key: string]: unknown;
  }

  class Geocoder {
    getLocation(address: string, callback: (status: string, result: GeocodeResult) => void): void;
    getAddress(location: Location | [number, number], callback: (status: string, result: ReGeocodeResult) => void): void;
    [key: string]: unknown;
  }

  class AutoComplete {
    search(keyword: string, callback: (status: string, result: AutoCompleteResult) => void): void;
    [key: string]: unknown;
  }

  class Driving {
    search(start: Location | [number, number], end: Location | [number, number], callback: (status: string, result: DrivingResult) => void): void;
    [key: string]: unknown;
  }

  class Icon {
    constructor(options?: Record<string, unknown>);
    [key: string]: unknown;
  }

  class Size {
    constructor(width: number, height: number);
    [key: string]: unknown;
  }

  class Pixel {
    constructor(x: number, y: number);
    [key: string]: unknown;
  }
}

