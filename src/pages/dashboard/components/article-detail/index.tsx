import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useHistory } from 'react-router-dom';
import { IonIcon } from '@ionic/react';
import { expandOutline, contractOutline } from 'ionicons/icons';

import './index.scss';
import { formatRelativeTime } from '@/utils/common';
import { EventRegistryArticle } from '@/types/EventRegistryArticle';
import Avatar from '@/components/avatar';
import ScrollToTop from '@/components/scroll-to-top';
import QuillEditor from '@/components/rich-text-editor';

const ArticleDetail: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const location = useLocation<{ article: EventRegistryArticle }>();
  const history = useHistory();
  const [article, setArticle] = useState<EventRegistryArticle | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);

  useEffect(() => {
    const articleData = location.state?.article;
    if (articleData) {
      setArticle(articleData);
    } else {
      history.goBack();
    }
  }, [location.state, history]);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!article) {
    return null;
  }

  return (
    <div className='article-detail-body'>
      <div className='article-detail-container' ref={containerRef}>
        <div className='article-title-box'>
          <div className='article-title-box-label'>{article.title}</div>
          <div className='article-title-box-btn'>
            <IonIcon
              className='article-expand-icon'
              slot='icon-only'
              icon={isExpanded ? contractOutline : expandOutline}
              onClick={() => setIsExpanded(!isExpanded)}
            >
            </IonIcon>
          </div>
        </div>

        <div className='article-content-box'>
          <div className={`article-content-left-box ${isDesktop && !isExpanded ? 'full-width' : ''}`}>
            <QuillEditor
              id='body'
              className='body-quill-editor'
              describe={article.body || '暂无内容'}
              readOnly={true}
            >
            </QuillEditor>
          </div>
          <div className={`article-content-right-box ${isDesktop && !isExpanded ? 'collapsed' : ''}`}>
            <div className='article-image-container'>
              {article.source && (
                <div className='article-source-box'>
                  <span>来源: {article.source.title || article.source.uri}</span>
                </div>
              )}
              <div className='time-label'>
                原文链接：<a href={article.url} target='_blank' rel='noopener noreferrer'>{article.url}</a><br></br>
                更新时间：<span>{formatRelativeTime(article.updateTime || article.createdTime)}</span>
              </div>
              {article.image && (
                <Avatar
                  docId={article.image}
                  alt={article.title}
                  shape='square'
                  width='100%'
                  className='article-image avatar-responsive'
                  enablePreview={true}
                  useDirectUrl={true}
                />
              )}
            </div>
          </div>
        </div>
        <ScrollToTop containerRef={containerRef} />
      </div>
    </div>
  );
};

export default ArticleDetail;

