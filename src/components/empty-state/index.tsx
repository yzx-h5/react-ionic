import React from 'react';
import { IonIcon } from '@ionic/react';
import { fileTrayOutline } from 'ionicons/icons';

import './index.scss';

const EmptyState: React.FC<any> = (props) => {
  return (
    <div className="empty-state-body">
      <div className='empty-state-box'>
        <IonIcon className="empty-state-icon" icon={ fileTrayOutline }></IonIcon>
        <p>Empty data</p>
      </div>
    </div>
  );
};

export default EmptyState;
