export interface MapProps {
  className? : string;
  securityJsCode: string; // 必填，安全密钥
  mapKey: string; // 必填，AMap API 的 key
  zoom?: number; // 地图初始化缩放级别，可选
  center?: [number, number]; // 地图中心点，可选
  currentLocation?: [number, number]; // 用户当前位置，可选
  onMapClick?: (event: MouseEvent) => void; // 地图点击事件回调
  onMarkerClick?: (event: MouseEvent, marker: AMap.Marker) => void; // 标记点击事件回调
  start?: [number, number]; // 起点
  end?: [number, number]; // 终点
}
