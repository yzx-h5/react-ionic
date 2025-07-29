import { get } from 'lodash';
import React, { useState, useEffect, useRef, memo } from 'react';
import { useSelector } from 'react-redux';
import { useParams, useHistory } from 'react-router-dom';
import {
  useIonToast,
  IonButton,
  IonTextarea,
  IonCard,
  IonCardContent
} from '@ionic/react';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { getById, updateStatus } from '@/api/products';
import { getImageUrl, formatDate } from '@/utils/common';
import Avatar from '@/components/avatar';
import ScrollToTop from '@/components/scroll-to-top';
import QuillEditor from '@/components/rich-text-editor';
import PostStatus from '@/components/post-status';
import RadioGroup from '@/components/radio-group';
import { PostStatusEnum } from '@/types/PostStatus';

// 审核选项定义
const AUDIT_OPTIONS = [
  { value: PostStatusEnum.APPROVED, label: '通过' },
  { value: PostStatusEnum.REJECTED, label: '拒绝' }
];

const ProductAuditDetail: React.FC = memo(() => {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useSelector((state: any) => state.token);
  const userInfoState = useSelector((state: any) => state.userInfo);
  const [product, setProduct] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [imageSrc, setImageSrc] = useState<any>('');
  const [auditStatus, setAuditStatus] = useState<string>('');
  const [reviewNote, setRemark] = useState<string>('');
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const { pid } = useParams<any>();
  const [present] = useIonToast();
  const history = useHistory();

  const handleImageLoad = () => setLoading(false);

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      startLoading();
      const { data } = await getById({ pid });
      setProduct(data);
      setImageSrc(await getImageUrl(data.thumbnail, token));
      setRemark(data.reviewNote || '');
      setAuditStatus(data.status);
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const handleAuditSubmit = async () => {
    if (!auditStatus) {
      showAlert('请选择审核结果');
      return;
    }

    try {
      startLoading();
      const auditTime = new Date().toISOString();
      const res = await updateStatus({
        pid,
        status: auditStatus,
        reviewNote,
        ...(auditStatus === PostStatusEnum.APPROVED && { onlineTime: auditTime }),
        ...(auditStatus === PostStatusEnum.REJECTED && { endTime: auditTime })
      });

      if (get(res, 'statusCode') === 200) {
        present({
          message: `审核${auditStatus === PostStatusEnum.APPROVED ? '通过' : '拒绝'}成功`,
          duration: 2000,
          color: 'success',
          position: 'top',
          animated: true
        });
        setTimeout(() => history.goBack(), 1000);
      } else {
        throw new Error(get(res, 'message', '审核失败'));
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex.message || ex));
    } finally {
      stopLoading();
    }
  };

  return (
    <div className='product-audit-detail-body'>
      <div className='product-audit-detail-container' ref={containerRef}>
        {product.productName && (
          <>
            <div className='product-title-box'>
              <PostStatus status={product.status} isPublic={product.isPublic} pid={product.pid} />
              <div className='product-title-box-label'>{product.productName}</div>
            </div>
          </>
        )}

        <div className='product-content-box'>
          <div className='left-box'>
            <QuillEditor
              id='describe'
              className='describe-quill-editor'
              describe={product.describe || 'Loading...'}
              readOnly={true}
            />
            {/* 审核操作区域 */}
            <IonCard className='audit-card'>
              <IonCardContent>
                <div className='audit-options'>
                  <RadioGroup
                    label='人工审核:'
                    required={true}
                    value={auditStatus}
                    onChange={(value) => setAuditStatus(value)}
                    options={AUDIT_OPTIONS}
                  />
                </div>

                <IonTextarea
                  label='审核备注:'
                  placeholder='请输入审核备注（可选）...'
                  value={reviewNote}
                  onIonInput={e => setRemark(e.detail.value!)}
                  rows={3}
                  fill='outline'
                  className='remark-textarea'
                >
                  <IonButton
                    fill='clear'
                    slot='end'
                    onClick={() => setRemark('')}
                    size='small'
                  >
                    清楚
                  </IonButton>
                </IonTextarea>
                <div className='audit-actions'>
                  <IonButton
                    expand='block'
                    className='orange-btn'
                    onClick={handleAuditSubmit}
                    disabled={!auditStatus}
                  >
                    提交
                  </IonButton>
                </div>
              </IonCardContent>
            </IonCard>
          </div>

          <div className='right-box'>
            <div className='product-image-container'>
              {product?.user?.avatar && (
                <div className='user-avatar-box'>
                  <Avatar docId={product.user.avatar} alt={product.user.realName} />
                  <span>作者: {product.user.realName}</span>
                </div>
              )}
              <div className='time-label mg-b-10'>
                更新时间：<span>{formatDate(product.updateTime, 'YYYY-MM-DD HH:mm')}</span>
              </div>

              {(product.thumbnail && loading) && (
                <img src='image/loading.gif' className='product-image' alt='Loading...' />
              )}
              {product.thumbnail ? (
                <img
                  alt={product.productName}
                  src={imageSrc}
                  onLoad={handleImageLoad}
                  className="product-image"
                />
              ) : (
                <img className="product-image" />
              )}
            </div>
          </div>
        </div>

        <ScrollToTop containerRef={containerRef} />
      </div>
    </div>
  );
});

export default ProductAuditDetail; 