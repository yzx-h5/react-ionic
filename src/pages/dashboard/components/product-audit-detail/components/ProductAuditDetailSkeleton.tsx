import React from 'react';
import { IonSkeletonText, IonCard, IonCardContent } from '@ionic/react';

const ProductAuditDetailSkeleton: React.FC = () => {
  return (
    <div className='product-audit-detail-container skeleton-product-audit-detail'>
      {/* 标题骨架屏 */}
      <div className='product-title-box'>
        <div className='product-title-box-label'>
          <IonSkeletonText animated style={{ width: '40%', height: '24px', margin: '0 auto' }} />
        </div>
        <div className='product-title-box-status'>
          <IonSkeletonText animated style={{ width: '60px', height: '24px' }} />
        </div>
      </div>

      {/* 内容骨架屏 */}
      <div className='product-content-box'>
        <div className='left-box'>
          {/* 文本内容骨架屏 */}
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
          </div>

          {/* 审核卡片骨架屏 */}
          <IonCard className='audit-card skeleton-audit-card'>
            <IonCardContent>
              <div className='skeleton-audit-content'>
                {/* 审核选项骨架屏 */}
                <div style={{ marginBottom: '16px' }}>
                  <IonSkeletonText animated style={{ width: '80px', height: '14px', marginBottom: '12px' }} />
                  <IonSkeletonText animated style={{ width: '120px', height: '20px', marginBottom: '8px' }} />
                  <IonSkeletonText animated style={{ width: '120px', height: '20px' }} />
                </div>
                {/* 备注输入框骨架屏 */}
                <IonSkeletonText animated style={{ width: '100%', height: '80px', marginBottom: '16px', borderRadius: '6px' }} />
                {/* 提交按钮骨架屏 */}
                <IonSkeletonText animated style={{ width: '100%', height: '40px', borderRadius: '4px' }} />
              </div>
            </IonCardContent>
          </IonCard>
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

export default ProductAuditDetailSkeleton;

