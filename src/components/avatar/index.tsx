import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  IonImg,
  IonSpinner,
  IonModal,
  IonButton,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonIcon,
  IonButtons
} from '@ionic/react';
import { close, download, addCircleOutline, removeCircleOutline, refreshOutline } from 'ionicons/icons';

import './index.scss';
import { getImageUrl } from '@/utils/common';
import { AvatarProps } from '@/types/Avatar';

const Avatar: React.FC<AvatarProps> = ({ docId, alt, className, shape = 'circle', width = '30px', height = '30px', enablePreview = false, useDirectUrl = false }) => {
  const token = useSelector((state: any) => state.token);
  const [avatarSrc, setAvatarSrc] = useState<any>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);
  const [imageScale, setImageScale] = useState<number>(1);

  useEffect(() => {
    const loadImage = async () => {
      if (!docId) {
        setAvatarSrc('image/null.png');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(false);
        if (useDirectUrl) {
          setAvatarSrc(docId);
        } else {
          const imageUrl = await getImageUrl(docId, token);
          setAvatarSrc(imageUrl);
        }
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    loadImage();
  }, [docId, token, useDirectUrl]);

  
  const baseClassName = shape === 'square' ? 'user-avatar-square' : 'user-avatar';
  
  const combinedClassName = className ? `${baseClassName} ${className}` : baseClassName;

  
  const containerStyle = {
    width: width,
    height: height,
    marginRight: '10px',
    cursor: enablePreview ? 'pointer' : 'default'
  };

  return (
    <div
      className={ `avatar-container ${combinedClassName}` }
      style={ containerStyle }
      onClick={ (e) => {
        if (isPreviewOpen) return;
        if (enablePreview && !loading && !error && avatarSrc) {
          setIsPreviewOpen(true);
        }
      } }
    >
      { loading ? (
        <div className='avatar-loading'>
          <IonSpinner name='crescent' />
        </div>
      ) : (
        <IonImg
          className='avatar-image'
          src={ avatarSrc }
          alt={ alt }
          onIonError={ (error) => {
            if (error.type === 'ionError') {
              setError(true);
            }
          } }
        />
      ) }

      { enablePreview && (
        <IonModal
          isOpen={ isPreviewOpen }
          onDidDismiss={ () => {
            setIsPreviewOpen(false);
            setImageScale(1);
          } }
          backdropDismiss={ true }
          className='avatar-preview-modal'
        >
          <div className='modal-wrapper'>
            <IonHeader className='modal-header'>
              <IonToolbar>
                <IonTitle>图片预览</IonTitle>
                <IonButtons slot='end'>
                  <IonButton
                    onClick={ () => {
                      setIsPreviewOpen(false);
                      setImageScale(1);
                    } }
                  >
                    <IonIcon icon={ close } />
                  </IonButton>
                </IonButtons>
              </IonToolbar>
            </IonHeader>

            <div className='modal-body'>
              <div className='image-preview-wrapper'>
                <img
                  src={ avatarSrc }
                  alt={ alt }
                  style={ {
                    transform: `scale(${imageScale})`,
                    transition: 'transform 0.3s ease-in-out'
                  } }
                  className='preview-image'
                />
              </div>
            </div>

            <div className='modal-footer-wrapper'>
              <div className='zoom-controls'>
                <IonButton
                  fill='clear'
                  className='zoom-btn'
                  onClick={ () => setImageScale(Math.max(0.5, imageScale - 0.25)) }
                  disabled={ imageScale <= 0.5 }
                >
                  <IonIcon icon={ removeCircleOutline } />
                </IonButton>
                <span className='zoom-text'>{ Math.round(imageScale * 100) }%</span>
                <IonButton
                  fill='clear'
                  className='zoom-btn'
                  onClick={ () => setImageScale(Math.min(3, imageScale + 0.25)) }
                  disabled={ imageScale >= 3 }
                >
                  <IonIcon icon={ addCircleOutline } />
                </IonButton>
                <IonButton
                  fill='clear'
                  className='zoom-btn'
                  onClick={ () => setImageScale(1) }
                >
                  <IonIcon icon={ refreshOutline } />
                </IonButton>
              </div>

              <div className='action-buttons'>
                <IonButton
                  className='action-btn download-btn'
                  fill='solid'
                  onClick={ (e) => {
                    e.stopPropagation();
                    if (!avatarSrc) return;
                    const link = document.createElement('a');
                    link.href = avatarSrc;
                    link.download = `${alt || docId || 'avatar'}`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  } }
                >
                  <IonIcon icon={ download } slot='start' />
                  下载图片
                </IonButton>

                <IonButton
                  className='action-btn close-btn'
                  fill='outline'
                  onClick={ (e) => {
                    e.stopPropagation();
                    setIsPreviewOpen(false);
                    setImageScale(1);
                  } }
                >
                  <IonIcon icon={ close } slot='start' />
                  关闭
                </IonButton>
              </div>
            </div>
          </div>
        </IonModal>
      ) }
    </div>
  );
};

export default Avatar;
