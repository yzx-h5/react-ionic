import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  IonImg
} from '@ionic/react';

import './index.scss';
import { getImageUrl } from '@/utils/common';
import { AvatarProps } from '@/types/Avatar';

const Avatar: React.FC<AvatarProps> = ({ docId, alt, className, shape = 'circle' }) => {
  const token = useSelector((state: any) => state.token);
  const [avatarSrc, setAvatarSrc] = useState<any>('');

  useEffect(() => {
    const loadImage = async () => {
      setAvatarSrc(await getImageUrl(docId, token));
    };
    loadImage();
  }, [docId]);

  // 根据shape参数确定基础类名
  const baseClassName = shape === 'square' ? 'user-avatar-square' : 'user-avatar';
  // 合并默认类名和传入的类名
  const combinedClassName = className ? `${baseClassName} ${className}` : baseClassName;

  return (
    <>
    <IonImg
      className={combinedClassName}
      src={ avatarSrc }
      alt={ alt }
    />
    </>
  );
};

export default Avatar;
