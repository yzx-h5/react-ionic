import { Marker } from '@/type/Marker';
export interface MapProps {
  apiKey: string; // 高德地图的 API Key
  center?: [number, number]; // 地图的中心点经纬度，默认为 [116.397428, 39.90923]
  zoom?: number; // 地图的缩放级别，默认值为 10
  markers?: Marker[]; // 地图标记
  className?: string; // 自定义 CSS 类名
  loadingText?: string; // 地图加载时的文字提示
  mapStyle?: string; // 地图的样式，比如 "amap://styles/whitesmoke"
  draggable?: boolean; // 地图是否可拖动
  showZoomControl?: boolean; // 是否显示缩放控件
  onMapClick?: (event: any) => void; // 地图点击事件回调
  onMarkerClick?: (event: any, marker: any) => void; // 标记点击事件回调
}
