export interface Marker {
  position: [number, number];
  title?: string;
  onMarkerClick?: (event: any, marker: any) => void; // 标记点击事件回调
  icon?: string
}