import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  IonImg
} from '@ionic/react';

import './index.scss';
import { getImageUrl } from '@/utils/common';

const Avatar: React.FC<any> = ({ docId ,alt}) => {
  const token = useSelector((state: any) => state.token);
  const [avatarSrc, setAvatarSrc] = useState<any>('');

  useEffect(() => {
    const loadImage = async () => {
      setAvatarSrc(await getImageUrl(docId, token));
    };
    loadImage();
  }, [docId]);

  return (
    <>
    <IonImg
      className='user-avatar'
      src={ avatarSrc }
      alt={ alt }
    />
    </>
  );
};

export default Avatar;
