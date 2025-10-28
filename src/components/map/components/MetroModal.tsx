import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent } from '@ionic/react';

interface MetroModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MetroModal: React.FC<MetroModalProps> = ({ isOpen, onClose }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleImageClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('Image clicked, current fullscreen state:', isFullscreen);
    // 添加延迟避免快速切换
    setTimeout(() => {
      console.log('Setting fullscreen to true');
      setIsFullscreen(true);
    }, 50);
  };

  const handleCloseFullscreen = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('Closing fullscreen');
    setIsFullscreen(false);
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // 只有点击背景层才关闭，不是图片
    if (e.target === e.currentTarget) {
      setIsFullscreen(false);
    }
  };

  // 全屏图层组件
  const fullscreenOverlay = isFullscreen ? (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.95)',
        zIndex: 99999999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={handleBackdropClick}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          console.log('Close button clicked');
          setIsFullscreen(false);
        }}
        style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          color: '#fff',
          fontSize: '16px',
          background: 'rgba(0,0,0,0.5)',
          padding: '10px 20px',
          borderRadius: '8px',
          cursor: 'pointer',
          zIndex: 100000000,
          border: 'none'
        }}
      >
        ✕
      </button>
      <img
        src="/image/metro.png"
        alt="深圳地铁路线图"
        style={{
          maxWidth: '95vw',
          maxHeight: '95vh',
          width: 'auto',
          height: 'auto',
          objectFit: 'contain'
        }}
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  ) : null;

  return (
    <>
      {/* 使用 Portal 将全屏图层渲染到 body，确保在最顶层 */}
      {fullscreenOverlay && createPortal(fullscreenOverlay, document.body)}
      
      {/* 原有的弹窗 */}
      <IonModal 
        isOpen={isOpen} 
        onDidDismiss={onClose}
        className="metro-modal"
      >
        <IonHeader>
          <IonToolbar>
            <IonTitle>深圳地铁路线图</IonTitle>
            <IonButtons slot="end">
              <IonButton onClick={onClose}>关闭</IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">
          <div style={{ 
            width: '100%', 
            height: '100%', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            overflow: 'auto',
            padding: '20px'
          }}>
            <div style={{
              textAlign: 'center',
              maxWidth: '900px',
              width: '100%'
            }}>
              {/* 地铁图片展示区域 */}
              <div style={{
                background: '#fff',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '20px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.1)'
              }}>
              <div style={{ position: 'relative' }}>
                <img 
                  src="/image/metro.png"
                  alt="深圳地铁路线图"
                  style={{
                    width: '100%',
                    height: 'auto',
                    borderRadius: '8px',
                    display: 'block',
                    cursor: 'pointer'
                  }}
                  onClick={handleImageClick}
                />
              </div>
                <p style={{
                  marginTop: '15px',
                  color: '#666',
                  fontSize: '13px'
                }}>
                  深圳地铁官方线路图 · 点击图片或按钮全屏查看
                </p>
              </div>

              {/* 交互式按钮区域 */}
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '12px',
                padding: '30px',
                marginBottom: '20px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.15)'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '15px' }}>🚇</div>
                <h3 style={{ color: '#fff', marginBottom: '12px', fontSize: '20px', fontWeight: '700' }}>交互式地铁地图</h3>
                <p style={{ color: 'rgba(255,255,255,0.9)', marginBottom: '20px', fontSize: '14px', lineHeight: '1.6' }}>
                  查看实时路线规划、换乘查询和时间表
                </p>
                
                <button
                  onClick={() => {
                    window.open('https://shenzhen.exploremetro.com/ditie/', '_blank', 'noopener,noreferrer');
                  }}
                  style={{
                    width: '100%',
                    padding: '14px 28px',
                    background: '#fff',
                    color: '#667eea',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.15)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                  }}
                >
                  打开交互式地铁图
                </button>
              </div>

              <div style={{
                background: '#fff3e0',
                border: '1px solid #ffb74d',
                borderRadius: '6px',
                padding: '12px',
                fontSize: '13px',
                color: '#8c8c8c'
              }}>
                <p style={{ margin: '0', lineHeight: '1.6' }}>
                  💡 提示：地图将在新窗口打开，请允许浏览器弹出窗口
                </p>
              </div>
            </div>
          </div>
        </IonContent>
      </IonModal>
    </>
  );
};

export default MetroModal;
