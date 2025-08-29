import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  IonImg,
  IonSpinner,
  IonModal,
  IonContent,
  IonButton,
  IonFooter
} from '@ionic/react';

import './index.scss';
import { getImageUrl } from '@/utils/common';
import { AvatarProps } from '@/types/Avatar';

const Avatar: React.FC<AvatarProps> = ({ docId, alt, className, shape = 'circle', width = '30px', height = '30px', enablePreview = false }) => {
  const token = useSelector((state: any) => state.token);
  const [avatarSrc, setAvatarSrc] = useState<any>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);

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
        const imageUrl = await getImageUrl(docId, token);
        if (imageUrl) {
          setAvatarSrc(imageUrl);
        } else {
          setAvatarSrc('image/null.png');
        }
      } catch (err) {
        setError(true);
        setAvatarSrc('image/null.png');
      } finally {
        setLoading(false);
      }
    };
    loadImage();
  }, [docId, token]);

  // 根据shape参数确定基础类名
  const baseClassName = shape === 'square' ? 'user-avatar-square' : 'user-avatar';
  // 合并默认类名和传入的类名
  const combinedClassName = className ? `${baseClassName} ${className}` : baseClassName;

  // 动态样式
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
          onIonError={ () => {
            if (!error) {
              setAvatarSrc('image/null.png');
              setError(true);
            }
          } }
        />
      ) }

      { enablePreview && (
        <IonModal
          isOpen={ isPreviewOpen }
          onDidDismiss={ () => setIsPreviewOpen(false) }
          backdropDismiss={ true }
          className='avatar-preview-modal'
        >
          <IonContent className='ion-padding'>
            <div className='verification-content'>
              <div className='image-preview-wrapper' style={ { textAlign: 'center' } }>
                <img
                  src={ avatarSrc }
                  alt={ alt }
                  style={ { maxWidth: '100%', height: 'auto' } }
                />
              </div>
            </div>


          </IonContent>
          <IonFooter>
            <div className='button-group'>
              <IonButton
                className='orange-btn'
                expand='block'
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
                下载
              </IonButton>

              <IonButton
                className='white-btn mg-t-10'
                fill='clear'
                expand='block'
                onClick={ (e) => {
                  e.stopPropagation();
                  setIsPreviewOpen(false);
                } }
              >
                关闭
              </IonButton>
            </div>
          </IonFooter>
        </IonModal>
      ) }
    </div>
  );
};

export default Avatar;
