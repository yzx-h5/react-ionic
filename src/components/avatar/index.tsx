import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  IonImg,
  IonSpinner
} from '@ionic/react';

import './index.scss';
import { getImageUrl } from '@/utils/common';
import { AvatarProps } from '@/types/Avatar';

const Avatar: React.FC<AvatarProps> = ({ docId, alt, className, shape = 'circle', width = '30px', height = '30px' }) => {
  const token = useSelector((state: any) => state.token);
  const [avatarSrc, setAvatarSrc] = useState<any>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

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
    marginRight: '10px'
  };

  return (
    <div className={`avatar-container ${combinedClassName}`} style={containerStyle}>
      {loading ? (
        <div className='avatar-loading'>
          <IonSpinner name='crescent' />
        </div>
      ) : (
        <IonImg
          className='avatar-image'
          src={avatarSrc}
          alt={alt}
          onIonError={() => {
            if (!error) {
              setAvatarSrc('image/null.png');
              setError(true);
            }
          }}
        />
      )}
    </div>
  );
};

export default Avatar;
