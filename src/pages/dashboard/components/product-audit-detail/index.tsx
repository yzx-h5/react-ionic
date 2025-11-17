import { get } from 'lodash';
import React, { useState, useEffect, useRef } from 'react';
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
import { getErrorMessage } from '@/utils/errorHandler';
import { getById, updateStatus } from '@/api/products';
import { formatRelativeTime } from '@/utils/common';
import Avatar from '@/components/avatar';
import ScrollToTop from '@/components/scroll-to-top';
import QuillEditor from '@/components/rich-text-editor';
import PostStatus from '@/components/post-status';
import RadioGroup from '@/components/radio-group';
import { PostStatusEnum, AUDIT_OPTIONS } from '@/types/PostStatus';
import ProductAuditDetailSkeleton from './components/ProductAuditDetailSkeleton';

const ProductAuditDetail: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [product, setProduct] = useState<any>({});
  const [auditStatus, setAuditStatus] = useState<string>('');
  const [reviewNote, setRemark] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const { pid } = useParams<any>();
  const [present] = useIonToast();
  const history = useHistory();
  const [isUnderReview, sutUnderReview] = useState<Boolean>(false);

  useEffect(() => {
    if (pid) {
      setProduct({});
      setAuditStatus('');
      setRemark('');
      sutUnderReview(false);
      init();
    }
  }, [pid]);

  const init = async () => {
    try {
      setLoading(true);
      startLoading();
      const { data } = await getById({ pid });
      setProduct(data);
      setRemark(data.reviewNote || '');
      setAuditStatus(data.status);
      sutUnderReview([PostStatusEnum.UNDER_REVIEW, PostStatusEnum.REJECTED].includes(data.status) && data.reviewNote)
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      setLoading(false);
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
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  };

  if (loading) {
    return (
      <div className='product-audit-detail-body'>
        <ProductAuditDetailSkeleton />
      </div>
    );
  }

  return (
    <div className='product-audit-detail-body'>
      <div className='product-audit-detail-container' ref={ containerRef }>
        { product.productName && (
          <>
            <div className='product-title-box'>
              <div className='product-title-box-label'>{ product.productName }</div>
              <div className='product-title-box-status'>
                <PostStatus status={ product.status } isPublic={ product.isPublic } pid={ product.pid } />
              </div>
            </div>
          </>
        ) }

        <div className='product-audit-content-box'>
          <div className='product-audit-left-box'>
            <QuillEditor
              id='describe'
              className='describe-quill-editor'
              describe={ product.describe || 'Loading...' }
              readOnly={ true }
            />
            {/* 审核操作区域 */ }
            { isUnderReview && (
              <IonCard className='audit-card'>
                <IonCardContent>
                  <div className='audit-options'>
                    <RadioGroup
                      label='人工审核:'
                      required={ true }
                      value={ auditStatus }
                      onChange={ (value) => setAuditStatus(value) }
                      options={ AUDIT_OPTIONS }
                    />
                  </div>

                  <IonTextarea
                    label='审核备注:'
                    placeholder='请输入审核备注（可选）...'
                    value={ reviewNote }
                    onIonInput={ e => setRemark(e.detail.value!) }
                    rows={ 3 }
                    fill='outline'
                    className='remark-textarea'
                  >
                    <IonButton
                      fill='clear'
                      slot='end'
                      onClick={ () => setRemark('') }
                      size='small'
                    >
                      清空
                    </IonButton>
                  </IonTextarea>
                  <div className='audit-actions'>
                    <IonButton
                      expand='block'
                      className='orange-btn'
                      onClick={ handleAuditSubmit }
                      disabled={
                        ![PostStatusEnum.APPROVED, PostStatusEnum.REJECTED].includes(
                          auditStatus as PostStatusEnum
                        )
                      }
                    >
                      提交
                    </IonButton>
                  </div>
                </IonCardContent>
              </IonCard>
            ) }
          </div>

          <div className='product-audit-right-box'>
            <div className='product-image-container'>
              { product?.user?.avatar && (
                <div className='user-avatar-box'>
                  <Avatar docId={ product.user.avatar } alt={ product.user.realName } enablePreview={ true } />
                  <span>作者: { product.user.realName }</span>
                </div>
              ) }
              <div className='time-label mg-b-10'>
                更新时间：<span>{ formatRelativeTime(product.updateTime) }</span>
              </div>

              <Avatar
                docId={ product.thumbnail || '' }
                alt={ product.productName }
                shape='square'
                width='100%'
                className='product-image avatar-responsive'
                enablePreview={ true }
              />
            </div>
          </div>
        </div>

        <ScrollToTop containerRef={ containerRef } />
      </div>
    </div>
  );
};

export default ProductAuditDetail; 