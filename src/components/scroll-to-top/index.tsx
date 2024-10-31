import React, { useState, useEffect } from 'react';
import { debounce } from 'lodash';
import { IonIcon } from '@ionic/react';
import { caretUpOutline } from 'ionicons/icons';
import './index.scss';

interface ScrollToTopProps {
  containerRef: React.RefObject<HTMLDivElement>;
  bottom?: number;
  right?: number;
}

const ScrollToTop: React.FC<ScrollToTopProps> = ({ containerRef, bottom = 60, right = 40 }) => {
  const [isVisible, setIsVisible] = useState(false);
  
  const toggleVisibility = () => {
    const container = containerRef.current;
    if (!container) return;
    const dom = container.shadowRoot ? container.shadowRoot.querySelector('.scroll-y') : container;
    if (dom && dom.scrollTop > 200) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  const debouncedToggleVisibility = debounce(toggleVisibility, 100);

  const scrollToTop = () => {
    const container = containerRef.current;
    if (!container) return;
    if (container.shadowRoot) {
      const dom = container.shadowRoot.querySelector('.scroll-y');
      if (!dom) return;
      dom.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
      return;
    }
    container.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    const container = containerRef.current;
    let dom: Element | null;
    if (!container) return;
    if (container.shadowRoot) {
      setTimeout(() => {
        if (!container.shadowRoot) return;
        dom = container.shadowRoot.querySelector('.scroll-y');
        if (!dom) return;
        dom.addEventListener('scroll', debouncedToggleVisibility);
      }, 50);
      return;
    }

    container.addEventListener('scroll', debouncedToggleVisibility);
    return () => {
      container.removeEventListener('scroll', debouncedToggleVisibility);
      if (dom) {
        dom.removeEventListener('scroll', debouncedToggleVisibility);
      }
    };
  }, [containerRef]);

  return (
    <div>
      {isVisible && (
        <button
          className='scroll-to-top'
          onClick={scrollToTop}
          style={{ bottom: `${bottom}px`, right: `${right}px` }}
        >
          <IonIcon icon={caretUpOutline}></IonIcon>
        </button>
      )}
    </div>
  );
};

export default ScrollToTop;