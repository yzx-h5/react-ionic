import { get } from 'lodash';
import React, { useState, useEffect, useRef, memo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useHistory } from 'react-router-dom';
import {
  useIonAlert,
  IonIcon,
  useIonToast
} from '@ionic/react';
import { createOutline, heart, heartOutline, trashOutline } from 'ionicons/icons';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { SETREFRESAH } from '@/redux/type';
import { collect, cancelCollect, deleteById, getById } from '@/api/products';
import { getImageUrl, formatDate } from '@/utils/common';
import Avatar from '@/components/avatar';
import ScrollToTop from '@/components/scroll-to-top';
import QuillEditor from '@/components/rich-text-editor';
import PostStatus from '@/components/post-status';

const ProductDetail: React.FC = memo(() => {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useSelector((state: any) => state.token);
  const userInfoState = useSelector((state: any) => state.userInfo);
  const [product, setProduct] = useState<any>({});
  const [collects, setCollects] = useState(product.collects);
  const [loading, setLoading] = useState(true);
  const [imageSrc, setImageSrc] = useState<any>('');
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const { pid } = useParams<any>();
  const [present] = useIonToast();
  const [presentAlert] = useIonAlert();
  const history = useHistory();
  const dispatch = useDispatch();

  const handleImageLoad = () => setLoading(false);

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      startLoading();
      const { data } = await getById({ pid });
      setProduct(data);
      setCollects(data.collects);
      setImageSrc(await getImageUrl(data.thumbnail, token));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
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
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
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
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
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

  return (
    <div className='product-detail-body'>
      <div className='product-detail-container' ref={containerRef}>
        {product.productName && (
          <>

            <div className='product-title-box'>
              <PostStatus status={product.status} isPublic={product.isPublic} pid={product.pid} />
              <div className='product-title-box-label'>{product.productName}</div>

              <div className='product-title-box-btn'>
                {collects ?
                  <IonIcon slot='icon-only' className='mg-r-10' icon={heart} onClick={handleCancelCollect}></IonIcon> :
                  <IonIcon slot='icon-only' className='mg-r-10' icon={heartOutline} onClick={handleCollect}></IonIcon>
                }
                {(userInfoState._id === product.uid || userInfoState.role === 'admin') && (<IonIcon className='mg-r-10' slot='icon-only' icon={createOutline} onClick={() => { handleEdit() }}></IonIcon>)}
                {(userInfoState._id === product.uid || userInfoState.role === 'admin') && (<IonIcon slot='icon-only' id={`is-detail`} icon={trashOutline}
                  onClick={() =>
                    presentAlert({
                      cssClass: 'err-massage-alert',
                      message: `<div>Are you sure you want to delete<span class='orange-label'r> ${product.productName}</span>?<div>`,
                      buttons: [{
                        text: 'Close',
                        role: 'cancel',
                        handler: () => {
                        },
                      },
                      {
                        text: 'OK',
                        role: 'confirm',
                        handler: () => {
                          handleDelete();
                        },
                      },],
                    })
                  }
                ></IonIcon>)}
              </div>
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
            >
            </QuillEditor>
          </div>
          <div className='right-box'>
            <div className={`product-image-container`}>
              {product?.user?.avatar && <div className='user-avatar-box'>
                <Avatar docId={product.user.avatar} alt={product.user.realName} />
                <span>
                  作者:  {product.user.realName}
                </span>
              </div>
              }
              <div className='time-label mg-b-10'>更新时间：<span>{formatDate(product.updateTime, 'YYYY-MM-DD HH:mm')}</span></div>
              {(product.thumbnail && loading) && <img src='image/loading.gif' className='product-image' alt='Loading...' />}
              {product.thumbnail ?
                <img
                  alt={product.productName}
                  src={imageSrc}
                  onLoad={handleImageLoad}
                  className="product-image"
                /> : <img className="product-image"></img>
              }
            </div>
          </div>
        </div>
        <ScrollToTop containerRef={containerRef} />
      </div>
    </div >
  );
});

export default ProductDetail;