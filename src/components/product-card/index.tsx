import React, { useState } from 'react';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonButton,
} from '@ionic/react';

import './index.scss';
import { getImageUrl, formatDate, highlightSearchText } from '@/utils/common';

const ProductCard: React.FC<any> = ({ product, searchText, handleClick = ()=>{} }) => {
  const [loading, setLoading] = useState(true);
  const handleImageLoad = () => {
    setLoading(false);
  };

  return (
    <IonCard className='product-card' onClick={()=>{handleClick(product)}}>
      <div className='product-card-inner'>
        <div className='product-card-front'>
          { loading &&
            <img
            src='image/loading.gif'
          />
          }
          { product.thumbnail && (
            <img
              alt={ product.productName }
              src={ getImageUrl(product.thumbnail) }
              onLoad={ handleImageLoad }
              style={ { display: loading ? 'none' : 'block' } }
            />
          ) }
          { (product.createdTime || product.describe) && <IonCardHeader>
            { product.createdTime && <IonCardSubtitle>
              更新时间：<span className='time-label'>{ formatDate(product.updateTime, 'YYYY-MM-DD HH:mm') }</span>
            </IonCardSubtitle> }
            { product.describe ? (
              <IonCardTitle><div
                dangerouslySetInnerHTML={ {
                  __html: product.describe
                    ? highlightSearchText(product.describe, searchText)
                    : '',
                } }
              /> </IonCardTitle>
            ) : (
              <IonCardTitle></IonCardTitle>
            )
            }
          </IonCardHeader> }
        </div>
        { false && (
          <div className='product-card-back'>
            <IonCardContent>
              <IonButton className='card-btn quote' fill="clear">报价</IonButton>
              <IonButton className='card-btn edit' fill="clear">编辑</IonButton>
              <IonButton className='card-btn delete' fill="clear">删除</IonButton>
            </IonCardContent>
          </div>) }
      </div>
    </IonCard>
  );
};

export default ProductCard;
