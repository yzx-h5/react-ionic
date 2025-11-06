import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent } from '@ionic/react';
import './MetroModal.scss';

interface MetroModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MetroModal: React.FC<MetroModalProps> = ({ isOpen, onClose }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleImageClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // 添加延迟避免快速切换
    setTimeout(() => {
      setIsFullscreen(true);
    }, 50);
  };

  const handleCloseFullscreen = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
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
    <div className="metro-fullscreen-overlay" onClick={handleBackdropClick}>
      <button
        className="metro-fullscreen-close"
        onClick={(e) => {
          e.stopPropagation();
          setIsFullscreen(false);
        }}
      >
        ✕
      </button>
      <img
        src="/image/metro.png"
        alt="深圳地铁路线图"
        className="metro-fullscreen-image"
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
          <div className="metro-content-wrapper">
            <div className="metro-content-inner">
              {/* 地铁图片展示区域 */}
              <div className="metro-image-section">
                <div className="metro-image-wrapper">
                  <img 
                    src="/image/metro.png"
                    alt="深圳地铁路线图"
                    className="metro-image"
                    onClick={handleImageClick}
                  />
                </div>
                <p className="metro-image-caption">
                  深圳地铁官方线路图 · 点击图片或按钮全屏查看
                </p>
              </div>

              {/* 交互式按钮区域 */}
              <div className="metro-interactive-section">
                <div className="metro-icon">🚇</div>
                <h3 className="metro-title">交互式地铁地图</h3>
                <p className="metro-description">
                  查看实时路线规划、换乘查询和时间表
                </p>
                
                <button
                  className="metro-button"
                  onClick={() => {
                    window.open('https://shenzhen.exploremetro.com/ditie/', '_blank', 'noopener,noreferrer');
                  }}
                >
                  打开交互式地铁图
                </button>
              </div>

              <div className="metro-tip">
                <p>💡 提示：地图将在新窗口打开，请允许浏览器弹出窗口</p>
              </div>
            </div>
          </div>
        </IonContent>
      </IonModal>
    </>
  );
};

export default MetroModal;
