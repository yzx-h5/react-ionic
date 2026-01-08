import React, { useEffect, useRef, useState } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import { MapProps } from '@/types/MapProps';
import { useAlert } from '@/hooks/useAlert';
import { store } from '@/redux/store';
import { setMapStyle } from '@/redux/actions';
import MetroModal from './components/MetroModal';
import './index.scss';

const Map: React.FC<MapProps> = ({ className, securityJsCode, mapKey, zoom, center, currentLocation }) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [startPoint, setStartPoint] = useState('');
  const [endPoint, setEndPoint] = useState('');
  const [startLocation, setStartLocation] = useState<[number, number] | null>(null);
  const [endLocation, setEndLocation] = useState<[number, number] | null>(null);
  const [currentLocationMarker, setCurrentLocationMarker] = useState<AMap.Marker | null>(null);
  const [map, setMap] = useState<AMap.Map | null>(null);
  const [geocoder, setGeocoder] = useState<AMap.Geocoder | null>(null);
  const [showMetroModal, setShowMetroModal] = useState(false);
  const { showAlert } = useAlert();
  useEffect(() => {
    if (!securityJsCode || !mapKey) {
      console.error('地图配置缺失:', { securityJsCode: !!securityJsCode, mapKey: !!mapKey });
      showAlert('地图配置缺失，请检查 securityJsCode 和 mapKey 配置');
      return;
    }

    window._AMapSecurityConfig = { securityJsCode };
    AMapLoader.load({
      key: mapKey,
      version: '2.0',
      plugins: ['AMap.Scale', 'AMap.ToolBar', 'AMap.Driving', 'AMap.TileLayer.Traffic', 'AMap.AutoComplete', 'AMap.PlaceSearch', 'AMap.Geocoder'],
    })
      .then((AMap) => {
        if (!mapContainerRef.current) return;
        const mapInstance = new AMap.Map(mapContainerRef.current, {
          viewMode: '3D',
          zoom,
          center,
        });

        
        setMap(mapInstance);
        setGeocoder(new AMap.Geocoder());

        const searchContainer = document.createElement('div');
        searchContainer.style.cssText = `
          position: absolute;
          top: 20px;
          left: 20px;
          z-index: 100;
          background: rgba(255, 255, 255, 0.9);
          padding: 12px;
          border-radius: 8px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.1);
          width: 280px;
        `;

        
        const startContainer = document.createElement('div');
        startContainer.style.cssText = `
          position: relative;
          margin-bottom: 8px;
        `;

        const startIcon = document.createElement('div');
        startIcon.innerHTML = '📍';
        startIcon.style.cssText = `
          position: absolute;
          left: 8px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 14px;
        `;

        const startInput = document.createElement('input');
        startInput.placeholder = '请输入起点（城市/地点）';
        startInput.style.cssText = `
          width: 100%;
          padding: 6px 6px 6px 28px;
          border: 1px solid #e8e8e8;
          border-radius: 4px;
          font-size: 13px;
          transition: all 0.3s;
          box-sizing: border-box;
          color: #666;
          background: transparent;
        `;
        startInput.onfocus = () => {
          startInput.style.borderColor = '#1890ff';
          startInput.style.boxShadow = '0 0 0 2px rgba(24,144,255,0.2)';
          startInput.style.background = 'rgba(255, 255, 255, 0.9)';
        };
        startInput.onblur = () => {
          startInput.style.borderColor = '#e8e8e8';
          startInput.style.boxShadow = 'none';
          startInput.style.background = 'transparent';
        };

        
        const endContainer = document.createElement('div');
        endContainer.style.cssText = `
          position: relative;
          margin-bottom: 8px;
        `;

        const endIcon = document.createElement('div');
        endIcon.innerHTML = '🏁';
        endIcon.style.cssText = `
          position: absolute;
          left: 8px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 14px;
        `;

        const endInput = document.createElement('input');
        endInput.placeholder = '请输入终点（城市/地点）';
        endInput.style.cssText = `
          width: 100%;
          padding: 6px 6px 6px 28px;
          border: 1px solid #e8e8e8;
          border-radius: 4px;
          font-size: 13px;
          transition: all 0.3s;
          box-sizing: border-box;
          color: #666;
          background: transparent;
        `;
        endInput.onfocus = () => {
          endInput.style.borderColor = '#1890ff';
          endInput.style.boxShadow = '0 0 0 2px rgba(24,144,255,0.2)';
          endInput.style.background = 'rgba(255, 255, 255, 0.9)';
        };
        endInput.onblur = () => {
          endInput.style.borderColor = '#e8e8e8';
          endInput.style.boxShadow = 'none';
          endInput.style.background = 'transparent';
        };
        const searchButton = document.createElement('button');
        searchButton.innerHTML = '规划路线';
        searchButton.style.cssText = `
          width: 100%;
          padding: 6px;
          background: #1890ff;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.3s;
          margin-bottom: 8px;
        `;
        searchButton.onmouseover = () => {
          searchButton.style.background = '#40a9ff';
        };
        searchButton.onmouseout = () => {
          searchButton.style.background = '#1890ff';
        };

        
        const mapStyleButton = document.createElement('button');
        const mapStyles = [
          { name: '标准', value: 'normal' },
          { name: '卫星', value: 'satellite' },
          { name: '幻彩', value: 'whitesmoke' },
          { name: '月光银', value: 'light' },
          { name: '远山黛', value: 'dark' },
          { name: '草色青', value: 'fresh' },
          { name: '雅士灰', value: 'grey' }
        ];
        
        const savedStyle = store.getState().mapStyle || 'normal';
        let currentStyleIndex = mapStyles.findIndex(s => s.value === savedStyle);
        if (currentStyleIndex === -1) currentStyleIndex = 0;
        mapStyleButton.innerHTML = `🗺️ 地图样式：${mapStyles[currentStyleIndex].name}`;
        
        mapStyleButton.style.cssText = `
          width: 100%;
          padding: 6px;
          background: #fa8c16;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.3s;
          margin-bottom: 8px;
        `;
        mapStyleButton.onmouseover = () => {
          mapStyleButton.style.background = '#ffa940';
        };
        mapStyleButton.onmouseout = () => {
          mapStyleButton.style.background = '#fa8c16';
        };

        
        if (savedStyle === 'satellite') {
          mapInstance.setMapStyle('amap://styles/satellite');
        } else if (savedStyle === 'normal') {
          mapInstance.setMapStyle('amap://styles/normal');
        } else {
          mapInstance.setMapStyle(`amap://styles/${savedStyle}`);
        }

        mapStyleButton.onclick = () => {
          currentStyleIndex = (currentStyleIndex + 1) % mapStyles.length;
          const style = mapStyles[currentStyleIndex];
          if (style.value === 'satellite') {
            mapInstance.setMapStyle('amap://styles/satellite');
          } else if (style.value === 'normal') {
            mapInstance.setMapStyle('amap://styles/normal');
          } else {
            mapInstance.setMapStyle(`amap://styles/${style.value}`);
          }
          
          store.dispatch(setMapStyle(style.value));
          mapStyleButton.innerHTML = `🗺️ 地图样式：${style.name}`;
        };

        const metroButton = document.createElement('button');
        metroButton.innerHTML = '深圳地铁路线图';
        metroButton.style.cssText = `
          width: 100%;
          padding: 6px;
          background: #52c41a;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.3s;
          margin-bottom: 8px;
        `;
        metroButton.onmouseover = () => {
          metroButton.style.background = '#73d13d';
        };
        metroButton.onmouseout = () => {
          metroButton.style.background = '#52c41a';
        };
        metroButton.onclick = () => {
          setShowMetroModal(true);
        };

        
        const trafficToggleButton = document.createElement('button');
        trafficToggleButton.innerHTML = '实时路况';
        trafficToggleButton.style.cssText = `
          width: 100%;
          padding: 6px;
          background: #1890ff;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.3s;
        `;
        startContainer.appendChild(startIcon);
        startContainer.appendChild(startInput);
        endContainer.appendChild(endIcon);
        endContainer.appendChild(endInput);
        
        searchContainer.appendChild(startContainer);
        searchContainer.appendChild(endContainer);
        searchContainer.appendChild(searchButton);
        searchContainer.appendChild(mapStyleButton);
        searchContainer.appendChild(metroButton);
        searchContainer.appendChild(trafficToggleButton);
        mapContainerRef.current.appendChild(searchContainer);
        const autoComplete = new AMap.AutoComplete({
          city: '全国',
          citylimit: false
        });

        
        const placeSearch = new AMap.PlaceSearch({
          city: '全国',
          pageSize: 5,
          pageIndex: 1
        });
        const createSuggestionList = (input: HTMLInputElement, isStart: boolean) => {
          const list = document.createElement('div');
          list.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 1px solid #e8e8e8;
            border-radius: 0 0 6px 6px;
            margin-top: 4px;
            max-height: 200px;
            overflow-y: auto;
            z-index: 1000;
            display: none;
            box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          `;

          input.addEventListener('input', (e) => {
            const value = (e.target as HTMLInputElement).value;
            if (isStart) {
              setStartPoint(value);
            } else {
              setEndPoint(value);
            }

            if (value) {
              autoComplete.search(value, (status: string, result: AMap.AutoCompleteResult) => {
                if (status === 'complete' && result.tips) {
                  list.innerHTML = '';
                  result.tips.forEach((tip: AMap.Tip) => {
                    const item = document.createElement('div');
                    item.style.cssText = `
                      padding: 8px 12px;
                      cursor: pointer;
                      transition: all 0.3s;
                      font-size: 14px;
                    `;
                    item.innerHTML = `
                      <div style="color: #666;">${tip.name}</div>
                      <div style="color: #999; font-size: 12px;">${tip.district}${tip.address}</div>
                    `;
                    item.onmouseover = () => {
                      item.style.background = '#f5f5f5';
                    };
                    item.onmouseout = () => {
                      item.style.background = 'white';
                    };
                    item.onclick = () => {
                      input.value = tip.name;
                      if (isStart) {
                        setStartPoint(tip.name);
                      } else {
                        setEndPoint(tip.name);
                      }
                      list.style.display = 'none';
                    };
                    list.appendChild(item);
                  });
                  list.style.display = 'block';
                } else {
                  list.style.display = 'none';
                }
              });
            } else {
              list.style.display = 'none';
            }
          });
          document.addEventListener('click', (e) => {
            if (!input.contains(e.target as Node) && !list.contains(e.target as Node)) {
              list.style.display = 'none';
            }
          });

          return list;
        };
        const startList = createSuggestionList(startInput, true);
        const endList = createSuggestionList(endInput, false);
        startContainer.appendChild(startList);
        endContainer.appendChild(endList);
        const geocoderInstance = new AMap.Geocoder();
        searchButton.onclick = () => {
          const startValue = startInput.value.trim();
          const endValue = endInput.value.trim();
          if (!startValue && !endValue) {
            showAlert('请至少输入起点或终点');
            return;
          }
          if (startValue && !endValue) {
            geocoderInstance.getLocation(startValue, (status: string, result: AMap.GeocodeResult) => {
              if (status === 'complete' && result.geocodes.length) {
                const location = result.geocodes[0].location;
                setStartLocation([location.lng, location.lat]);
                
                
                mapInstance.clearMap();
                
                
                const marker = new AMap.Marker({
                  position: [location.lng, location.lat],
                  label: { content: '起点', offset: new AMap.Pixel(15, 10) },
                });
                mapInstance.add(marker);
                mapInstance.setCenter([location.lng, location.lat]);
                mapInstance.setZoom(15);
              } else {
                showAlert('起点地址解析失败，请检查地址是否正确');
              }
            });
            return;
          }
          
          if (!startValue && endValue) {
            geocoderInstance.getLocation(endValue, (status: string, result: AMap.GeocodeResult) => {
              if (status === 'complete' && result.geocodes.length) {
                const location = result.geocodes[0].location;
                setEndLocation([location.lng, location.lat]);
                mapInstance.clearMap();
                const marker = new AMap.Marker({
                  position: [location.lng, location.lat],
                  label: { content: '终点', offset: new AMap.Pixel(15, 10) },
                });
                mapInstance.add(marker);
                
                
                mapInstance.setCenter([location.lng, location.lat]);
                mapInstance.setZoom(15);
              } else {
                showAlert('终点地址解析失败，请检查地址是否正确');
              }
            });
            return;
          }
          
          geocoderInstance.getLocation(startValue, (status: string, result: any) => {
            if (status === 'complete' && result.geocodes.length) {
              const startLocation = result.geocodes[0].location;
              setStartLocation([startLocation.lng, startLocation.lat]);
              geocoderInstance.getLocation(endValue, (status: string, result: AMap.GeocodeResult) => {
                if (status === 'complete' && result.geocodes.length) {
                  const endLocation = result.geocodes[0].location;
                  setEndLocation([endLocation.lng, endLocation.lat]);
                  mapInstance.clearMap();
                  const startMarker = new AMap.Marker({
                    position: [startLocation.lng, startLocation.lat],
                    label: { content: '起点', offset: new AMap.Pixel(15, 10) },
                  });
                  const endMarker = new AMap.Marker({
                    position: [endLocation.lng, endLocation.lat],
                    label: { content: '终点', offset: new AMap.Pixel(15, 10) },
                  });

                  mapInstance.add(startMarker);
                  mapInstance.add(endMarker);

                  
                  const driving = new AMap.Driving({
                    map: mapInstance,
                    showTraffic: true,
                    policy: AMap.DrivingPolicy.LEAST_TIME,
                  });

                  
                  driving.search(
                    [startLocation.lng, startLocation.lat],
                    [endLocation.lng, endLocation.lat],
                    (status: string, result: AMap.DrivingResult) => {
                      if (status === 'complete' && result.routes && result.routes.length > 0) {
                        const route = result.routes[0];
                        const distance = ((route.distance || 0) / 1000).toFixed(2);
                        let totalSeconds = 0;
                        if ((route as any).time) {
                          totalSeconds = (route as any).time;
                        } else if (route.duration) {
                          totalSeconds = route.duration;
                        } else if (route.steps && route.steps.length > 0) {
                          totalSeconds = route.steps.reduce((sum: number, step: AMap.RouteStep) => {
                            const stepTime = (step as any).duration || (step as any).time || 0;
                            return sum + stepTime;
                          }, 0);
                        }
                        
                        const totalMinutes = Math.ceil(totalSeconds / 60);
                        const hours = Math.floor(totalMinutes / 60);
                        const minutes = totalMinutes % 60;
                        const timeText = hours > 0 ? `${hours}小时${minutes}分钟` : `${minutes}分钟`;

                        const path = route.steps.flatMap((step: AMap.RouteStep) => step.path);
                        if (path.length < 2) {
                          console.error('路径数据不足，无法动画');
                          return;
                        }

                        const midPoint = path[Math.floor(path.length / 2)];

                        const polyline = new AMap.Polyline({
                          path,
                          showDir: true,
                          strokeColor: '#28F',
                          strokeWeight: 5,
                          strokeOpacity: 0.8,
                          isOutline: true,
                          outlineColor: '#fff',
                          borderWeight: 2,
                          showTraffic: true,
                        });

                        mapInstance.add(polyline);
                        mapInstance.setFitView([polyline]);

                        const infoText = new AMap.Text({
                          text: `距离：${distance} 公里<br> 预计时间：${timeText}`,
                          position: midPoint,
                          style: {
                            backgroundColor: 'rgba(0,0,0,0.7)',
                            color: '#fff',
                            padding: '5px',
                            borderRadius: '5px'
                          },
                        });
                        mapInstance.add(infoText);
                      } else {
                        console.error('路线规划失败', result);
                        showAlert('路线规划失败，请检查地址是否正确');
                      }
                    }
                  );
                } else {
                  showAlert('终点地址解析失败，请检查地址是否正确');
                }
              });
            } else {
              showAlert('起点地址解析失败，请检查地址是否正确');
            }
          });
        };

        const traffic = new AMap.TileLayer.Traffic({
          zIndex: 10,
          opacity: 0.8
        });
        mapInstance.add(traffic);
        let trafficVisible = true;
        trafficToggleButton.onmouseover = () => {
          trafficToggleButton.style.background = trafficVisible ? '#40a9ff' : '#f0f0f0';
        };
        trafficToggleButton.onmouseout = () => {
          trafficToggleButton.style.background = trafficVisible ? '#1890ff' : '#fff';
        };
        trafficToggleButton.onclick = () => {
          trafficVisible = !trafficVisible;
          if (trafficVisible) {
            traffic.setMap(mapInstance);
            trafficToggleButton.style.background = '#1890ff';
            trafficToggleButton.style.color = '#fff';
            trafficToggleButton.innerHTML = '🚦 实时路况';
          } else {
            traffic.setMap(null);
            trafficToggleButton.style.background = '#fff';
            trafficToggleButton.style.color = '#666';
            trafficToggleButton.style.border = '1px solid #e8e8e8';
            trafficToggleButton.innerHTML = '🚦 显示路况';
          }
        };
      })
      .catch((e) => {
        console.error('地图加载失败', e);
        showAlert(`地图加载失败: ${e.message || '请检查地图密钥配置'}`);
      });
  }, [securityJsCode, mapKey, zoom, center, showAlert]);

  
  useEffect(() => {
    if (!map || !geocoder) return;
    if (currentLocationMarker) {
      (map as any).remove(currentLocationMarker);
      setCurrentLocationMarker(null);
    }
    if (currentLocation) {
      const userMarker = new AMap.Marker({
        position: currentLocation,
        icon: new AMap.Icon({
          size: new AMap.Size(30, 30),
          image: 'data:image/svg+xml;base64,' + btoa(`
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#007AFF">
              <circle cx="12" cy="12" r="8" fill="#007AFF" stroke="#fff" stroke-width="2"/>
              <circle cx="12" cy="12" r="3" fill="#fff"/>
            </svg>
          `),
          imageSize: new AMap.Size(30, 30)
        }),
        title: '我的位置',
        label: {
          content: '我的位置',
          offset: new AMap.Pixel(0, -35),
          style: {
            backgroundColor: 'rgba(0,122,255,0.8)',
            color: '#fff',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
            border: 'none'
          }
        }
      });
      map.add(userMarker);
      setCurrentLocationMarker(userMarker);
      setStartLocation(currentLocation);
      geocoder.getAddress(currentLocation, (status: string, result: AMap.ReGeocodeResult) => {
        if (status === 'complete' && result.regeocode) {
          const address = result.regeocode.formattedAddress;
          if (address) {
            setStartPoint(address);
            
            const startInput = document.querySelector('input[placeholder*="起点"]') as HTMLInputElement;
            if (startInput) {
              startInput.value = address;
            }
          }
        }
      });
    }
  }, [map, geocoder, currentLocation]);

  return (
    <>
      <div ref={ mapContainerRef } className={ className } style={ { width: '100%', height: '100%' } } />
      {}
      <MetroModal 
        isOpen={showMetroModal} 
        onClose={() => setShowMetroModal(false)} 
      />
    </>
  );
};

export default Map;
