import React, { useState, useEffect, useRef } from 'react';
import {
  IonCard,
  IonCardContent,
  IonButton,
  IonIcon,
} from '@ionic/react';
import { chevronBack, chevronForward } from 'ionicons/icons';
import { CarouselProps } from '@/types/Carousel';
import './index.scss';

const Carousel: React.FC<CarouselProps> = ({
  items = [],
  autoPlay = true,
  autoPlayInterval = 3000,
  showDots = true,
  showArrows = true,
  height = '300px'
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [nextIndex, setNextIndex] = useState(0);
  const transitionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 自动轮播
  useEffect(() => {
    if (!autoPlay || items.length <= 1) return;

    const interval = setInterval(() => {
      goToNext();
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [autoPlay, autoPlayInterval, items.length, currentIndex]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, []);

  // 执行动画切换
  const executeTransition = (targetIndex: number) => {
    if (isTransitioning || targetIndex === currentIndex) return;

    setIsTransitioning(true);
    setNextIndex(targetIndex);

    // 动画完成后更新当前索引
    transitionTimeoutRef.current = setTimeout(() => {
      setCurrentIndex(targetIndex);
      setIsTransitioning(false);
    }, 600); // 动画持续时间
  };

  // 下一张
  const goToNext = () => {
    const nextIdx = currentIndex === items.length - 1 ? 0 : currentIndex + 1;
    executeTransition(nextIdx);
  };

  // 上一张
  const goToPrevious = () => {
    const prevIdx = currentIndex === 0 ? items.length - 1 : currentIndex - 1;
    executeTransition(prevIdx);
  };

  // 跳转到指定索引
  const goToSlide = (index: number) => {
    executeTransition(index);
  };

  // 处理图片点击
  const handleImageClick = (link: string) => {
    if (link) {
      if (link.startsWith('http')) {
        window.open(link, '_blank');
      } else {
        window.location.href = link;
      }
    }
  };

  if (!items || items.length === 0) {
    return null;
  }

  const currentItem = items[currentIndex];
  const nextItem = items[nextIndex];

  return (
    <IonCard className='carousel-container'>
      <IonCardContent className='carousel-content' style={ { height } }>
        <div className='carousel-wrapper'>
          {/* 当前显示的图片 */ }
          <div className={ `carousel-slide current ${isTransitioning ? 'slide-out' : ''}` }>
            <img
              src={ currentItem.imageUrl }
              alt={ currentItem.title || `轮播图 ${currentIndex + 1}` }
              className='carousel-image'
              onClick={ () => handleImageClick(currentItem.link) }
              onError={ (e) => {
                const target = e.target as HTMLImageElement;
                target.src = '/image/null.png';
              } }
            />
            {/* 图片信息覆盖层 */ }
            { (currentItem.title || currentItem.description) && (
              <div className='carousel-overlay'>
                { currentItem.title && <h3 className='carousel-title'>{ currentItem.title }</h3> }
                { currentItem.description && <p className='carousel-description'>{ currentItem.description }</p> }
              </div>
            ) }
          </div>

          {/* 下一张图片（动画时显示） */ }
          { isTransitioning && (
            <div className='carousel-slide next slide-in'>
              <img
                src={ nextItem.imageUrl }
                alt={ nextItem.title || `轮播图 ${nextIndex + 1}` }
                className='carousel-image'
                onClick={ () => handleImageClick(nextItem.link) }
                onError={ (e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/image/null.png';
                } }
              />
              {/* 图片信息覆盖层 */ }
              { (nextItem.title || nextItem.description) && (
                <div className='carousel-overlay'>
                  { nextItem.title && <h3 className='carousel-title'>{ nextItem.title }</h3> }
                  { nextItem.description && <p className='carousel-description'>{ nextItem.description }</p> }
                </div>
              ) }
            </div>
          ) }

          {/* 左右箭头 */ }
          { showArrows && items.length > 1 && (
            <>
              <IonButton
                fill='clear'
                className='carousel-arrow carousel-arrow-left'
                onClick={ goToPrevious }
                disabled={ isTransitioning }
              >
                <IonIcon icon={ chevronBack } />
              </IonButton>
              <IonButton
                fill='clear'
                className='carousel-arrow carousel-arrow-right'
                onClick={ goToNext }
                disabled={ isTransitioning }
              >
                <IonIcon icon={ chevronForward } />
              </IonButton>
            </>
          ) }

          {/* 指示点 */ }
          { showDots && items.length > 1 && (
            <div className='carousel-dots'>
              { items.map((_, index) => (
                <button
                  key={ index }
                  className={ `carousel-dot ${index === currentIndex ? 'active' : ''}` }
                  onClick={ () => goToSlide(index) }
                  disabled={ isTransitioning }
                />
              )) }
            </div>
          ) }
        </div>
      </IonCardContent>
    </IonCard>
  );
};

export default Carousel;
