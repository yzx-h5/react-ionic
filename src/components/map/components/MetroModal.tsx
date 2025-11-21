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
    
    if (e.target === e.currentTarget) {
      setIsFullscreen(false);
    }
  };

  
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
      {}
      {fullscreenOverlay && createPortal(fullscreenOverlay, document.body)}
      
      {}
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
              {}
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

              {}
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
