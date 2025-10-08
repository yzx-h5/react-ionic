import { get } from 'lodash';
import React, { useState, useEffect, useRef, memo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, useHistory } from 'react-router-dom';
import {
  useIonAlert,
  IonIcon,
  useIonToast,
  IonSkeletonText
} from '@ionic/react';
import { createOutline, bookmarks, bookmarksOutline, trashOutline } from 'ionicons/icons';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { SETREFRESAH } from '@/redux/type';
import { collect, cancelCollect, deleteById, getById } from '@/api/products';
import { formatDate } from '@/utils/common';
import Avatar from '@/components/avatar';
import ScrollToTop from '@/components/scroll-to-top';
import QuillEditor from '@/components/rich-text-editor';
import PostStatus from '@/components/post-status';

const ProductDetail: React.FC = memo(() => {
  const containerRef = useRef<HTMLDivElement>(null);
  const userInfoState = useSelector((state: any) => state.userInfo);
  const [product, setProduct] = useState<any>({});
  const [collects, setCollects] = useState(product.collects);
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const { pid } = useParams<any>();
  const [present] = useIonToast();
  const [presentAlert] = useIonAlert();
  const history = useHistory();
  const dispatch = useDispatch();

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      setLoading(true);
      startLoading();
      const { data } = await getById({ pid });
      setProduct(data);
      setCollects(data.collects);
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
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

  // 骨架屏组件
  if (loading) {
    return (
      <div className='product-detail-body'>
        <div className='product-detail-container skeleton-product-detail' ref={ containerRef }>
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
      </div>
    );
  }

  return (
    <div className='product-detail-body'>
      <div className='product-detail-container' ref={ containerRef }>
        { product.productName && (
          <>
            <div className='product-title-box'>
              <div className='product-title-box-label'>{ product.productName }</div>
              <div className='product-title-box-status'>
                <PostStatus status={ product.status } isPublic={ product.isPublic } pid={ product.pid } />
                <div className='product-title-box-btn'>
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
          </>
        ) }

        <div className='product-content-box'>
          <div className='left-box'>
            <QuillEditor
              id='describe'
              className='describe-quill-editor'
              describe={ product.describe || 'Loading...' }
              readOnly={ true }
            >
            </QuillEditor>
          </div>
          <div className='right-box'>
            <div className={ `product-image-container` }>
              { product?.user?.avatar && <div className='user-avatar-box'>
                <Avatar docId={ product.user.avatar } alt={ product.user.realName } enablePreview={ true } />
                <span>
                  作者: { product.user.realName }
                </span>
              </div>
              }
              <div className='time-label mg-b-10'>更新时间：<span>{ formatDate(product.updateTime, 'YYYY-MM-DD HH:mm') }</span></div>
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
});

export default ProductDetail;