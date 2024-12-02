import { get } from 'lodash';
import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  useIonToast,
  IonIcon,
  useIonAlert
} from '@ionic/react';
import { createOutline, heart, heartOutline, trashOutline } from 'ionicons/icons';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { getImageUrl, formatDate, highlightSearchText } from '@/utils/common';
import { collect, cancelCollect, deleteById } from '@/api/products';
import Avatar from '@/components/avatar';

const ProductCard: React.FC<any> = ({ product, searchText, handleClick = () => { }, handleInit = () => { } }) => {
  const token = useSelector((state: any) => state.token);
  const userInfoState = useSelector((state: any) => state.userInfo);
  const [collects, setCollects] = useState(product.collects);
  const [imageSrc, setImageSrc] = useState<any>('');
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [loading, setLoading] = useState(true);
  const [present] = useIonToast();
  const [presentAlert] = useIonAlert();

  const handleImageLoad = () => {
    setLoading(false);
  };

  useEffect(() => {
    const loadImage = async () => {
      setImageSrc(await getImageUrl(product.thumbnail, token));
    };
    loadImage();
  }, []);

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
        present({
          message: get(res, 'message'),
          duration: 500,
          color: 'light',
          position: 'top',
          animated: true
        });
        setCollects(true);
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
        present({
          message: get(res, 'message'),
          duration: 500,
          color: 'light',
          position: 'top',
          animated: true
        });
        setCollects(false);
        return
      }
      throw new Error(get(res, 'message'));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  return (
    <IonCard className='product-card'>
      <div className='product-card-inner'>
        { collects ? <IonIcon
          className='collect-icon orange-icon'
          icon={ heart }
        /> : <></>
        }
        <div className='product-card-front'>
          { product.thumbnail ? (
            <>
              { loading &&
                <img src='image/loading.gif' />
              }
              <img
                onClick={ () => { handleClick(product) } }
                alt={ product.productName }
                src={ imageSrc }
                onLoad={ handleImageLoad }
                style={ { display: loading ? 'none' : 'block' } }
              />
            </>
          ) :
            <img onClick={ () => { handleClick(product) } } src='image/null.jpeg' />
          }
          { (product.updateTime || product.productName) && <IonCardHeader onClick={ () => { handleClick(product) } }>
            { product.createdTime &&
              <IonCardSubtitle>
                <div className='product-card-foot-box'>
                  <div className='product-card-foot-box-avatar'>
                    <Avatar docId={ product.user.avatar } alt={ product.user.realName } />
                    <span className='time-label'>{ product.user.realName }</span>
                  </div>
                  <div className='product-card-foot-box-time'>
                    更新时间：<span className='time-label'>{ formatDate(product.updateTime, 'YYYY-MM-DD HH:mm') }</span>
                  </div>
                </div>
              </IonCardSubtitle> }
            { product.productName ? (
              <IonCardTitle>
                <div
                  dangerouslySetInnerHTML={ {
                    __html: product.productName
                      ? highlightSearchText(`${product.productName}`, searchText)
                      : '',
                  } }
                />
              </IonCardTitle>
            ) : (
              <IonCardTitle></IonCardTitle>
            )
            }
          </IonCardHeader> }
        </div>
        <div className='product-card-back'>
          <IonCardContent>
            { collects ?
              <IonButton className='card-btn mg-r-5 edit' fill='clear' onClick={ handleCancelCollect }>
                <IonIcon slot='start' className='orange-icon' icon={ heart }></IonIcon>
              </IonButton> :
              <IonButton className='card-btn mg-r-5 edit' fill='clear' onClick={ handleCollect }>
                <IonIcon slot='start' icon={ heartOutline }></IonIcon>
              </IonButton>
            }
            { (userInfoState._id === product.uid || userInfoState.role === 'admin') && (
              <>
                <IonButton className='card-btn mg-r-5 edit' fill='clear' onClick={ () => { handleClick(product, 'edit') } }>
                  <IonIcon slot='start' icon={ createOutline }></IonIcon>
                </IonButton>
                <IonButton className='card-btn delete' fill='clear'
                  onClick={ () =>
                    presentAlert({
                      cssClass: 'err-massage-alert',
                      message: `<div>确定删除<span class='orange-label'r> ${product.productName}</span>?<div>`,
                      buttons: [{
                        text: '取消',
                        role: 'cancel',
                        handler: () => {
                        },
                      },
                      {
                        text: '确定',
                        role: 'confirm',
                        handler: () => {
                          handleDelete();
                        },
                      },],
                    })
                  }
                >
                  <IonIcon slot='start' id={ `is-detail` } icon={ trashOutline }></IonIcon>
                </IonButton>
              </>
            ) }
          </IonCardContent>
        </div>
      </div>
    </IonCard>
  );
};

export default ProductCard;
