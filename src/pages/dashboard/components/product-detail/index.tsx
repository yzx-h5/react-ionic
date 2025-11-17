import { get } from 'lodash';
import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useHistory } from 'react-router-dom';
import {
  useIonAlert,
  IonIcon,
  useIonToast
} from '@ionic/react';
import { createOutline, bookmarks, bookmarksOutline, trashOutline, eye, eyeOff } from 'ionicons/icons';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { getErrorMessage } from '@/utils/errorHandler';
import { SETREFRESAH } from '@/redux/type';
import { collect, cancelCollect, deleteById, getById } from '@/api/products';
import { formatRelativeTime } from '@/utils/common';
import Avatar from '@/components/avatar';
import ScrollToTop from '@/components/scroll-to-top';
import QuillEditor from '@/components/rich-text-editor';
import PostStatus from '@/components/post-status';
import ProductDetailSkeleton from './components/ProductDetailSkeleton';

const ProductDetail: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const userInfoState = useSelector((state: any) => state.userInfo);
  const [product, setProduct] = useState<any>({});
  const [collects, setCollects] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(true);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const { pid } = useParams<any>();
  const [present] = useIonToast();
  const [presentAlert] = useIonAlert();
  const history = useHistory();
  const dispatch = useDispatch();
  useEffect(() => {
    if (pid) {
      setProduct({});
      setCollects(false);
      init();
    }
  }, [pid]);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const init = async () => {
    try {
      setLoading(true);
      startLoading();
      const response = await getById({ pid });
      const data = response?.data;
      if (data) {
        setProduct(data);
        setCollects(data.collects);
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      setLoading(false);
      stopLoading();
    }
  };

  const handleDelete = async () => {
    try {
      startLoading();
      const res = await deleteById({ pid: get(product, 'pid') });
      if (get(res, 'statusCode') === 200) {
        present({ message: get(res, 'message'), duration: 500, color: 'light', position: 'top', animated: true });
        dispatch({ type: SETREFRESAH, data: true });
        setTimeout(() => history.goBack(), 500);
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  };

  const handleCollect = async () => {
    await handleCollectAction(collect);
  };

  const handleCancelCollect = async () => {
    await handleCollectAction(cancelCollect);
  };

  const handleCollectAction = async (action: (data: any) => Promise<any>) => {
    try {
      startLoading();
      const res = await action({ pid: get(product, 'pid') });
      if (get(res, 'statusCode') === 200) {
        setCollects(get(res, 'data.uid', []).includes(userInfoState['_id']));
        dispatch({ type: SETREFRESAH, data: true });
      } else {
        throw new Error(get(res, 'message'));
      }
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  };

  const handleEdit = () => {
    history.push({
      pathname: `/dashboard/product-edit/${product.pid}`,
      state: { content: product },
    });
  };

  if (loading || !product.productName) {
    return (
      <div className='product-detail-body'>
        <ProductDetailSkeleton />
      </div>
    );
  }

  return (
    <div className='product-detail-body'>
      <div className='product-detail-container' ref={ containerRef }>
        <div className='product-title-box'>
              <div className='product-title-box-label'>{ product.productName }</div>
              <div className='product-title-box-status'>
                <PostStatus status={ product.status } isPublic={ product.isPublic } pid={ product.pid } />
                <div className='product-title-box-btn'>
                  <IonIcon 
                    slot='icon-only' 
                    className='mg-r-10' 
                    icon={ isExpanded ? eye : eyeOff } 
                    onClick={ () => setIsExpanded(!isExpanded) }
                  ></IonIcon>
                  { collects ?
                    <IonIcon slot='icon-only' className='mg-r-10 orange-icon' icon={ bookmarks } onClick={ handleCancelCollect }></IonIcon> :
                    <IonIcon slot='icon-only' className='mg-r-10' icon={ bookmarksOutline } onClick={ handleCollect }></IonIcon>
                  }
                  { (userInfoState._id === product.uid || userInfoState.role === 'admin') && (<IonIcon className='mg-r-10' slot='icon-only' icon={ createOutline } onClick={ () => { handleEdit() } }></IonIcon>) }
                  { (userInfoState._id === product.uid || userInfoState.role === 'admin') && (<IonIcon slot='icon-only' id={ `is-detail` } icon={ trashOutline }
                    onClick={ () =>
                      presentAlert({
                        cssClass: 'err-massage-alert',
                        message: `<div>确定要删除 <span class='orange-label'>${product.productName}</span> 吗？</div>`,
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
                  ></IonIcon>) }
                </div>
              </div>
            </div>

        <div className='product-content-box'>
          <div className={`product-content-left-box ${isDesktop && !isExpanded ? 'full-width' : ''}`}>
            <QuillEditor
              id='describe'
              className='describe-quill-editor'
              describe={ product.describe || 'Loading...' }
              readOnly={ true }
            >
            </QuillEditor>
          </div>
          <div className={`product-content-right-box ${isDesktop && !isExpanded ? 'collapsed' : ''}`}>
            <div className='product-image-container'>
              { product?.user?.avatar && <div className='user-avatar-box'>
                <Avatar docId={ product.user.avatar } alt={ product.user.realName } enablePreview={ true } />
                <span>
                  作者: { product.user.realName }
                </span>
              </div>
              }
              <div className='time-label mg-b-10'>更新时间：<span>{ formatRelativeTime(product.updateTime) }</span></div>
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
    </div >
  );
};

export default ProductDetail;