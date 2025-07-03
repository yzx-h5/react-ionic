import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  IonImg
} from '@ionic/react';

import './index.scss';
import { getImageUrl } from '@/utils/common';

interface AvatarProps {
  docId: string;
  alt?: string;
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({ docId, alt, className }) => {
  const token = useSelector((state: any) => state.token);
  const [avatarSrc, setAvatarSrc] = useState<any>('');

  useEffect(() => {
    const loadImage = async () => {
      setAvatarSrc(await getImageUrl(docId, token));
    };
    loadImage();
  }, [docId]);

  // 合并默认类名和传入的类名
  const combinedClassName = className ? `user-avatar ${className}` : 'user-avatar';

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
