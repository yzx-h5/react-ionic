import React from 'react';
import { IonCard, IonCardContent, IonSkeletonText } from '@ionic/react';

const DashboardStatCardSkeleton: React.FC = () => {
  return (
    <IonCard className="skeleton-card">
      <IonCardContent>
        <div className="stat-card-content">
          <div className="stat-icon">
            <IonSkeletonText animated style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
          </div>
          <div className="stat-info">
            <div className="stat-value">
              <IonSkeletonText animated style={{ width: '60px', height: '28px' }} />
            </div>
            <IonSkeletonText animated style={{ width: '80px', height: '13px', marginTop: '6px' }} />
          </div>
        </div>
      </IonCardContent>
    </IonCard>
  );
};

export default DashboardStatCardSkeleton;

