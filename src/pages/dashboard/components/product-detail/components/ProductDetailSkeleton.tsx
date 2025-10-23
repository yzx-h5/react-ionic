import React from 'react';
import { IonSkeletonText } from '@ionic/react';

const ProductDetailSkeleton: React.FC = () => {
  return (
    <div className='product-detail-container skeleton-product-detail'>
      {/* 标题骨架屏 */}
      <div className='product-title-box'>
        <div className='product-title-box-label'>
          <IonSkeletonText animated style={{ width: '40%', height: '24px', margin: '0 auto' }} />
        </div>
        <div className='product-title-box-status'>
          <IonSkeletonText animated style={{ width: '60px', height: '24px', marginRight: '10px' }} />
          <div className='product-title-box-btn'>
            <IonSkeletonText animated style={{ width: '20px', height: '20px', marginRight: '10px', borderRadius: '50%' }} />
            <IonSkeletonText animated style={{ width: '20px', height: '20px', marginRight: '10px', borderRadius: '50%' }} />
            <IonSkeletonText animated style={{ width: '20px', height: '20px', borderRadius: '50%' }} />
          </div>
        </div>
      </div>

      {/* 内容骨架屏 */}
      <div className='product-content-box'>
        <div className='left-box'>
          <div className='skeleton-content'>
            <IonSkeletonText animated style={{ width: '100%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '95%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '98%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '90%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '97%', height: '16px', marginBottom: '20px' }} />
            
            <IonSkeletonText animated style={{ width: '100%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '92%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '96%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '88%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '94%', height: '16px', marginBottom: '20px' }} />

            <IonSkeletonText animated style={{ width: '100%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '93%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '70%', height: '16px', marginBottom: '12px' }} />
          </div>
        </div>
        <div className='right-box'>
          <div className='product-image-container'>
            {/* 用户头像骨架屏 */}
            <div className='user-avatar-box'>
              <IonSkeletonText animated style={{ width: '32px', height: '32px', borderRadius: '50%', marginRight: '8px' }} />
              <IonSkeletonText animated style={{ width: '80px', height: '12px' }} />
            </div>
            {/* 时间骨架屏 */}
            <div className='time-label mg-b-10'>
              <IonSkeletonText animated style={{ width: '140px', height: '10px' }} />
            </div>
            {/* 产品图片骨架屏 */}
            <IonSkeletonText animated style={{ width: '100%', height: '300px', borderRadius: '8px' }} className='skeleton-product-image' />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailSkeleton;

