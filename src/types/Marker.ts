export interface Marker {
  position: [number, number];
  title?: string;
  onMarkerClick?: (event: any, marker: any) => void; 
  icon?: string
}