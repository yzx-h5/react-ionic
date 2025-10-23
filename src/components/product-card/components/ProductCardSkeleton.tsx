import React from 'react';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonSkeletonText
} from '@ionic/react';

const ProductCardSkeleton: React.FC = () => {
  return (
    <IonCard className='product-card skeleton-product-card'>
      <div className='product-card-inner'>
        <div className='product-card-front'>
          <div className='skeleton-thumbnail'>
            <IonSkeletonText animated style={{ width: '100%', height: '200px', borderRadius: '0' }} />
          </div>
          <IonCardHeader>
            <IonCardSubtitle>
              <div className='product-card-foot-box'>
                <div className='product-card-foot-box-avatar'>
                  <IonSkeletonText animated style={{ width: '20px', height: '20px', borderRadius: '50%' }} />
                  <IonSkeletonText animated style={{ width: '60px', height: '8px', marginLeft: '5px' }} />
                </div>
                <div className='product-card-foot-box-time'>
                  <IonSkeletonText animated style={{ width: '100px', height: '8px' }} />
                </div>
              </div>
            </IonCardSubtitle>
            <IonCardTitle>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <IonSkeletonText animated style={{ width: '60%', height: '16px' }} />
                <IonSkeletonText animated style={{ width: '50px', height: '20px', borderRadius: '4px' }} />
              </div>
            </IonCardTitle>
          </IonCardHeader>
        </div>
      </div>
    </IonCard>
  );
};

export default ProductCardSkeleton;

