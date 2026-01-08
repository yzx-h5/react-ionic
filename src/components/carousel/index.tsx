import { useMemo, useState, useEffect } from 'react';
import { IonCard, IonCardContent } from '@ionic/react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { CarouselProps } from '@/types/Carousel';

import './index.scss';

const Carousel: React.FC<CarouselProps> = ({
  items = [],
  autoPlay = true,
  autoPlayInterval = 3000,
  showDots = true,
  showArrows = true,
  height = '300px',
}) => {
  if (!items || items.length === 0) return null;
  const autoplayPlugin = useMemo(() => (
    autoPlay && items.length > 1
      ? Autoplay({ delay: autoPlayInterval, stopOnInteraction: false, stopOnMouseEnter: true })
      : undefined
  ), [autoPlay, items.length, autoPlayInterval]);
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: items.length > 1, duration: 20, align: 'center' },
    autoplayPlugin ? [autoplayPlugin] : []
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on('select', onSelect);
    onSelect();
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  const handleImageClick = (link?: string) => {
    if (!link) return;
    if (link.startsWith('http')) {
      window.open(link, '_blank');
    } else {
      window.location.href = link;
    }
  };

  const canScrollPrev = emblaApi?.canScrollPrev() ?? false;
  const canScrollNext = emblaApi?.canScrollNext() ?? false;

  return (
    <IonCard className='carousel-container'>
      <IonCardContent className='carousel-content' style={{ height }}>
        <div className='carousel-wrapper'>
          <div className='embla'>
            <div className='embla__viewport' ref={emblaRef}>
              <div className='embla__container'>
                {items.map((item, index) => (
                  <div className='embla__slide' key={index}>
                    <div className='carousel-slide'>
                      <img
                        src={item.imageUrl}
                        alt={item.title || `轮播图 ${index + 1}`}
                        className='carousel-image'
                        onClick={() => handleImageClick(item.link)}
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement;
                          target.onerror = null;
                          target.src = '/image/null.png';
                        }}
                      />
                      {(item.title || item.description) && (
                        <div className='carousel-overlay'>
                          {item.title && <h3 className='carousel-title'>{item.title}</h3>}
                          {item.description && (
                            <p className='carousel-description'>{item.description}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {showArrows && items.length > 1 && (
              <>
                <button
                  className='embla__button embla__button--prev'
                  onClick={() => emblaApi?.scrollPrev()}
                  disabled={!canScrollPrev}
                  aria-label='上一张'
                >
                  ‹
                </button>
                <button
                  className='embla__button embla__button--next'
                  onClick={() => emblaApi?.scrollNext()}
                  disabled={!canScrollNext}
                  aria-label='下一张'
                >
                  ›
                </button>
              </>
            )}

            {showDots && items.length > 1 && (
              <div className='embla__dots'>
                {scrollSnaps.map((_, idx) => (
                  <button
                    key={idx}
                    className={`embla__dot ${idx === selectedIndex ? 'is-selected' : ''}`}
                    onClick={() => emblaApi?.scrollTo(idx)}
                    aria-label={`跳转到第 ${idx + 1} 张`}
                  />)
                )}
              </div>
            )}
          </div>
        </div>
      </IonCardContent>
    </IonCard>
  );
};

export default Carousel;
