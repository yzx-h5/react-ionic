import React from 'react';
import {
  IonCard,
  IonCardTitle,
  IonCardSubtitle,
} from '@ionic/react';

import './index.scss';
import { formatRelativeTime, highlightSearchText } from '@/utils/common';
import { ArticleCardProps } from '@/types/ArticleCard';
import Avatar from '@/components/avatar';
import ProductCardSkeleton from '@/components/product-card/components/ProductCardSkeleton';

const ArticleCard: React.FC<ArticleCardProps> = ({ 
  article, 
  searchText = '', 
  handleClick = () => {}, 
  loading = false 
}) => {
  if (loading) {
    return <ProductCardSkeleton />;
  }

  return (
    <IonCard className='article-card' onClick={() => handleClick(article)}>
      <div className='article-card-inner'>
        <div className='article-card-background'>
          <Avatar 
            docId={article.image || ''}
            alt={article.title}
            shape='square'
            width='100%'
            height='100%'
            className='article-thumbnail'
            useDirectUrl={true}
          />
        </div>
        
        <div className='article-card-front'>
          {(article.updateTime || article.title) && (
            <div className='article-card-info-box'>
              <IonCardTitle>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  {article.title ? (
                    <div
                      className='article-card-title'
                      title={article.title}
                      dangerouslySetInnerHTML={{
                        __html: highlightSearchText(article.title, searchText) || '',
                      }}
                    />
                  ) : null}
                </div>
              </IonCardTitle>
              
              {article.source && (
                <IonCardSubtitle>
                  <div className='article-card-foot-box'>
                    <div className='article-card-foot-box-source'>
                      <span className='source-label'>{article.source.title || article.source.uri}</span>
                    </div>
                    <div className='article-card-foot-box-time'>
                      <span className='time-label'>
                        {formatRelativeTime(article.dateTimePub || article.dateTime)}
                      </span>
                    </div>
                  </div>
                </IonCardSubtitle>
              )}
            </div>
          )}
        </div>
      </div>
    </IonCard>
  );
};

export default ArticleCard;

