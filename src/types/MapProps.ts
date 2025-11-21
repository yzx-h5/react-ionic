export interface MapProps {
  className? : string;
  securityJsCode: string; 
  mapKey: string; 
  zoom?: number; 
  center?: [number, number]; 
  currentLocation?: [number, number]; 
  onMapClick?: (event: MouseEvent) => void; 
  onMarkerClick?: (event: MouseEvent, marker: AMap.Marker) => void; 
  start?: [number, number]; 
  end?: [number, number]; 
}
