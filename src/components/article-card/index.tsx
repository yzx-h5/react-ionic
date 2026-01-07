import React from 'react';
import {
  IonCard,
  IonCardTitle,
  IonCardSubtitle,
} from '@ionic/react';

import './index.scss';
import { formatRelativeTime, highlightSearchText, truncateText } from '@/utils/common';
import { EventRegistryArticle } from '@/types/EventRegistryArticle';
import Avatar from '@/components/avatar';
import ProductCardSkeleton from '@/components/product-card/components/ProductCardSkeleton';

interface ArticleCardProps {
  article: EventRegistryArticle;
  searchText?: string;
  handleClick?: (article: EventRegistryArticle) => void;
  loading?: boolean;
}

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
                      style={{ flex: 1 }}
                      title={article.title}
                      dangerouslySetInnerHTML={{
                        __html: truncateText(article.title)
                          ? highlightSearchText(truncateText(article.title, 7), searchText)
                          : '',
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

