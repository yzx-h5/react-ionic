import { get } from 'lodash';
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  useIonToast,
  IonIcon,
  useIonAlert,
  IonSkeletonText
} from '@ionic/react';
import { createOutline, bookmarks, bookmarksOutline, trashOutline } from 'ionicons/icons';

import './index.scss';
import { SETREFRESAH } from '@/redux/type';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { formatDate, highlightSearchText, truncateText } from '@/utils/common';
import { collect, cancelCollect, deleteById } from '@/api/products';
import Avatar from '@/components/avatar';
import PostStatus from '@/components/post-status';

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
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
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
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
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
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  // 骨架屏组件
  if (loading) {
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
        <div className='product-card-front'>
          <div onClick={ () => { handleClick(product) } }>
            <Avatar 
              docId={ product.thumbnail || '' }
              alt={ product.productName }
              shape='square'
              width='100%'
              height='200px'
              className='product-thumbnail'
            />
          </div>
          
          { (product.updateTime || product.productName) && (
            <IonCardHeader onClick={ () => { handleClick(product) } }>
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
                        { formatDate(product.updateTime, 'YYYY-MM-DD HH:mm') }
                      </span>
                    </div>
                  </div>
                </IonCardSubtitle>
              )}
              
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
            </IonCardHeader>
          )}
        </div>
        
        <div className='product-card-back'>
          <IonCardContent>
            { collects ? (
              <IonButton 
                className='card-btn edit' 
                fill='clear' 
                onClick={ handleCancelCollect }
                title='取消收藏'
              >
                <IonIcon slot='start' className='orange-icon' icon={ bookmarks } />
              </IonButton>
            ) : (
              <IonButton 
                className='card-btn edit' 
                fill='clear' 
                onClick={ handleCollect }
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
                  onClick={ () => { handleClick(product, 'edit') } }
                  title='编辑'
                >
                  <IonIcon slot='start' icon={ createOutline } />
                </IonButton>
                
                <IonButton 
                  className='card-btn delete' 
                  fill='clear'
                  title='删除'
                  onClick={ () =>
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
                  }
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
