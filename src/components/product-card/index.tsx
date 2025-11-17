import { get } from 'lodash';
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  IonButton,
  IonCard,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  useIonToast,
  IonIcon,
  useIonAlert
} from '@ionic/react';
import { createOutline, bookmarks, bookmarksOutline, trashOutline } from 'ionicons/icons';

import './index.scss';
import { SETREFRESAH } from '@/redux/type';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { getErrorMessage } from '@/utils/errorHandler';
import { formatRelativeTime, highlightSearchText, truncateText } from '@/utils/common';
import { collect, cancelCollect, deleteById } from '@/api/products';
import Avatar from '@/components/avatar';
import PostStatus from '@/components/post-status';
import ProductCardSkeleton from './components/ProductCardSkeleton';

const ProductCard: React.FC<any> = ({ product, searchText, handleClick = () => { }, handleInit = () => { }, loading = false }) => {
  const userInfoState = useSelector((state: { userInfo: any }) => state.userInfo);
  const [collects, setCollects] = useState(product?.collects);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [present] = useIonToast();
  const [presentAlert] = useIonAlert();
  const dispatch = useDispatch();

  useEffect(() => {
    setCollects(product?.collects);
  }, [product]);

  const handleDelete = async () => {
    try {
      startLoading();
      const res = await deleteById({ pid: get(product, 'pid') });
      if (get(res, 'statusCode') === 200) {
        present({
          message: get(res, 'message'),
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        handleInit();
        return
      }
      throw new Error(get(res, 'message'));
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  };

  const handleCollect = async () => {
    try {
      startLoading();
      const res = await collect({ pid: get(product, 'pid') });
      if (get(res, 'statusCode') === 200) {
        setCollects(true);
        dispatch({ type: SETREFRESAH, data: true });
        handleInit();
        return
      }
      throw new Error(get(res, 'message'));
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  };

  const handleCancelCollect = async () => {
    try {
      startLoading();
      const res = await cancelCollect({ pid: get(product, 'pid') });
      if (get(res, 'statusCode') === 200) {
        setCollects(false);
        handleInit();
        dispatch({ type: SETREFRESAH, data: true });
        return
      }
      throw new Error(get(res, 'message'));
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  };

  if (loading) {
    return <ProductCardSkeleton />;
  }

  return (
    <IonCard className='product-card'>
      { collects && (
        <IonIcon
          className='collect-icon orange-icon'
          icon={ bookmarks }
        />
      )}
      
      <div className='product-card-inner'>
        <div className='product-card-background' onClick={ () => { handleClick(product) } }>
          <Avatar 
            docId={ product.thumbnail || '' }
            alt={ product.productName }
            shape='square'
            width='100%'
            height='100%'
            className='product-thumbnail'
          />
        </div>
        
        <div className='product-card-front'>
          { (product.updateTime || product.productName) && (
            <div className='product-card-info-box' onClick={ () => { handleClick(product) } }>
              <IonCardTitle>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  { product.productName ? (
                    <div
                      style={{ flex: 1 }}
                      title={ product.productName }
                      dangerouslySetInnerHTML={ {
                        __html: truncateText(product.productName)
                          ? highlightSearchText(truncateText(product.productName, 7), searchText)
                          : '',
                      } }
                    />
                  ) : null }
                  <PostStatus 
                    status={ product.status } 
                    isPublic={ product.isPublic } 
                    pid={ product.pid } 
                  />
                </div>
              </IonCardTitle>
              
              { product.createdTime && (
                <IonCardSubtitle>
                  <div className='product-card-foot-box'>
                    <div className='product-card-foot-box-avatar'>
                      <Avatar 
                        docId={ product.user.avatar } 
                        alt={ product.user.realName } 
                        width='20px' 
                        height='20px' 
                      />
                      <span className='time-label'>{ product.user.realName }</span>
                    </div>
                    <div className='product-card-foot-box-time'>
                      <span className='time-label'>
                        { formatRelativeTime(product.updateTime) }
                      </span>
                    </div>
                  </div>
                </IonCardSubtitle>
              )}
            </div>
          )}
        </div>
        
        <div className='product-card-back'>
          <IonCardContent>
            { collects ? (
              <IonButton 
                className='card-btn edit' 
                fill='clear' 
                onClick={ (e) => { e.stopPropagation(); handleCancelCollect(); } }
                title='取消收藏'
              >
                <IonIcon slot='start' className='orange-icon' icon={ bookmarks } />
              </IonButton>
            ) : (
              <IonButton 
                className='card-btn edit' 
                fill='clear' 
                onClick={ (e) => { e.stopPropagation(); handleCollect(); } }
                title='收藏'
              >
                <IonIcon slot='start' icon={ bookmarksOutline } />
              </IonButton>
            )}
            
            { (userInfoState._id === product.uid || userInfoState.role === 'admin') && (
              <>
                <IonButton 
                  className='card-btn edit' 
                  fill='clear' 
                  onClick={ (e) => { e.stopPropagation(); handleClick(product, 'edit'); } }
                  title='编辑'
                >
                  <IonIcon slot='start' icon={ createOutline } />
                </IonButton>
                
                <IonButton 
                  className='card-btn delete' 
                  fill='clear'
                  title='删除'
                  onClick={ (e) => {
                    e.stopPropagation();
                    presentAlert({
                      cssClass: 'err-massage-alert',
                      message: `<div>确定要删除 <span class='orange-label'>${ product.productName }</span> 吗？</div>`,
                      buttons: [{
                        text: '取消',
                        role: 'cancel',
                        handler: () => {},
                      },
                      {
                        text: '确定',
                        role: 'confirm',
                        handler: () => {
                          handleDelete();
                        },
                      }],
                    })
                  }}
                >
                  <IonIcon slot='start' icon={ trashOutline } />
                </IonButton>
              </>
            )}
          </IonCardContent>
        </div>
      </div>
    </IonCard>
  );
};

export default ProductCard;
