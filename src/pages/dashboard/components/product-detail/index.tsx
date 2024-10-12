import { get } from 'lodash';
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { getById } from '@/api/products';
import { getImageUrl, formatDate } from '@/utils/common';

const ProductDetail: React.FC = () => {
  const [loading, setLoading] = useState(true);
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
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  return (
    <>
      <div className='product-detail-container'>
        <div className='product-name'>{ product.productName || '无标题' }</div>
        <div className='product-content-box'>
          <div className='left-box'>
            <span className='time-label'>更新时间：{ formatDate(product.updateTime, 'YYYY-MM-DD HH:mm') }</span>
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
              <img
                alt={ product.productName }
                src={ getImageUrl(product.thumbnail) }
                onLoad={ handleImageLoad }
                className="product-image"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductDetail;
