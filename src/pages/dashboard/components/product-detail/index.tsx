import { get } from 'lodash';
import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { getById } from '@/api/products';
import { getImageUrl, formatDate } from '@/utils/common';
import Avatar from '@/components/avatar';
import ScrollToTop from '@/components/scroll-to-top';

const ProductDetail: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useSelector((state: any) => state.token);
  const [loading, setLoading] = useState(true);
  const [imageSrc, setImageSrc] = useState<any>('');
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [product, setProduct] = useState<any>({});
  const { pid } = useParams<any>();

  const handleImageLoad = () => {
    setLoading(false);
  };

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      startLoading();
      const { data } = await getById({ pid });
      setProduct(data);
      setImageSrc(await getImageUrl(data.thumbnail, token));
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  return (
    <>
      <div className='product-detail-container' ref={ containerRef }>
        <div className='product-name'>{ product.productName || '无标题' }</div>
        <div className='product-content-box'>
          <div className='left-box'>
            <div
              className='describe-box'
              dangerouslySetInnerHTML={ {
                __html: product.describe,
              } }
            />
          </div>
          <div className='right-box'>
            { loading && <img src='image/loading.gif' className='product-image' alt='Loading...' /> }
            <div className={ `product-image-container ${loading ? 'hidden' : ''}` }>
              { product?.user?.avatar && <div className='user-avatar-box'>
                <Avatar docId={ product.user.avatar } alt={ product.user.realName }/>
                <span>
                  作者:  { product.user.realName }
                </span>
              </div>
              }
              <div className='time-label mg-b-10'>更新时间：<span>{ formatDate(product.updateTime, 'YYYY-MM-DD HH:mm') }</span></div>
              <img
                alt={ product.productName }
                src={ imageSrc }
                onLoad={ handleImageLoad }
                className="product-image"
              />
            </div>
          </div>
        </div>
        <ScrollToTop containerRef={ containerRef } />
      </div>
    </>
  );
};

export default ProductDetail;
