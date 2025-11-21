import React from 'react';
import { IonSkeletonText, IonFooter } from '@ionic/react';

const ProductEditSkeleton: React.FC = () => {
  return (
    <div className='edit-body skeleton-product-edit'>
      <div className='edit-body-left-box'>
        {}
        <div className='skeleton-editor'>
          {}
          <div className='skeleton-toolbar'>
            <IonSkeletonText animated style={{ width: '30px', height: '30px', marginRight: '8px', borderRadius: '4px' }} />
            <IonSkeletonText animated style={{ width: '30px', height: '30px', marginRight: '8px', borderRadius: '4px' }} />
            <IonSkeletonText animated style={{ width: '30px', height: '30px', marginRight: '8px', borderRadius: '4px' }} />
            <IonSkeletonText animated style={{ width: '1px', height: '24px', marginRight: '8px' }} />
            <IonSkeletonText animated style={{ width: '30px', height: '30px', marginRight: '8px', borderRadius: '4px' }} />
            <IonSkeletonText animated style={{ width: '30px', height: '30px', marginRight: '8px', borderRadius: '4px' }} />
            <IonSkeletonText animated style={{ width: '30px', height: '30px', marginRight: '8px', borderRadius: '4px' }} />
          </div>
          {}
          <div className='skeleton-editor-content'>
            <IonSkeletonText animated style={{ width: '100%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '95%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '98%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '90%', height: '16px', marginBottom: '20px' }} />
            
            <IonSkeletonText animated style={{ width: '100%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '92%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '96%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '88%', height: '16px', marginBottom: '20px' }} />
            
            <IonSkeletonText animated style={{ width: '100%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '93%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '97%', height: '16px', marginBottom: '12px' }} />
          </div>
        </div>
        {}
        <IonFooter className='ion-padding pd-t-0'>
          <IonSkeletonText animated style={{ width: '100%', height: '44px', borderRadius: '4px' }} />
        </IonFooter>
      </div>
      <div className='edit-body-right-box'>
        {}
        <div className='skeleton-upload-box'>
          <IonSkeletonText animated style={{ width: '100%', height: '200px', borderRadius: '8px' }} />
        </div>
        {}
        <div className='skeleton-input-box'>
          <IonSkeletonText animated style={{ width: '40px', height: '12px', marginBottom: '8px' }} />
          <IonSkeletonText animated style={{ width: '100%', height: '48px', borderRadius: '4px' }} />
        </div>
        {}
        <div className='skeleton-input-box'>
          <IonSkeletonText animated style={{ width: '50px', height: '12px', marginBottom: '8px' }} />
          <IonSkeletonText animated style={{ width: '100%', height: '48px', borderRadius: '4px' }} />
        </div>
        {}
        <div className='skeleton-radio-box'>
          <IonSkeletonText animated style={{ width: '60px', height: '14px', marginBottom: '12px' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <IonSkeletonText animated style={{ width: '100px', height: '20px' }} />
            <IonSkeletonText animated style={{ width: '100px', height: '20px' }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductEditSkeleton;

