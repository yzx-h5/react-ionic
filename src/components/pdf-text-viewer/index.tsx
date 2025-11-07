import React, { useState, useRef, useEffect } from 'react';
import { 
  IonModal, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent, 
  IonButton, 
  IonButtons, 
  IonSearchbar 
} from '@ionic/react';
import { PdfTextViewerProps } from '@/types/PdfTextViewer';
import './index.scss';

const PdfTextViewer: React.FC<PdfTextViewerProps> = ({ isOpen, textResults, colorStatistics, onClose }) => {
  const [searchText, setSearchText] = useState<string>('');
  const [debouncedSearchText, setDebouncedSearchText] = useState<string>('');
  const [matchedIndices, setMatchedIndices] = useState<number[]>([]);
  const contentRef = useRef<HTMLIonContentElement>(null);
  const itemRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  // 防抖处理搜索文本
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchText(searchText);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchText]);

  // 当防抖后的搜索文本改变时执行搜索
  useEffect(() => {
    if (!debouncedSearchText.trim()) {
      setMatchedIndices([]);
      return;
    }

    // 查找所有匹配的索引
    const matches: number[] = [];
    textResults.forEach((item, index) => {
      if (item.text.toLowerCase().includes(debouncedSearchText.toLowerCase())) {
        matches.push(index);
      }
    });

    setMatchedIndices(matches);

    // 滚动到第一个匹配项
    if (matches.length > 0) {
      setTimeout(() => scrollToItem(matches[0]), 100);
    }
  }, [debouncedSearchText, textResults]);

  // 转义正则表达式特殊字符
  const escapeRegExp = (string: string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };

  // 处理搜索输入
  const handleSearch = (value: string) => {
    setSearchText(value);
  };

  // 滚动到指定项
  const scrollToItem = (index: number) => {
    const element = itemRefs.current[index];
    if (element && contentRef.current) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // 高亮文本 - 使用防抖后的搜索文本
  const highlightText = (text: string, search: string) => {
    if (!search.trim()) {
      return text;
    }

    try {
      const escapedSearch = escapeRegExp(search);
      const parts = text.split(new RegExp(`(${escapedSearch})`, 'gi'));
      return parts.map((part) => 
        part.toLowerCase() === search.toLowerCase() ? 
          `<mark class="highlight-mark">${part}</mark>` : 
          part
      ).join('');
    } catch (error) {
      console.error('Highlight error:', error);
      return text;
    }
  };

  // 清空搜索
  const handleModalDismiss = () => {
    setSearchText('');
    setDebouncedSearchText('');
    setMatchedIndices([]);
    onClose();
  };

  return (
    <IonModal 
      isOpen={isOpen} 
      onDidDismiss={handleModalDismiss}
      className="pdf-text-viewer-modal"
    >
      <IonHeader>
        <IonToolbar>
          <IonTitle>提取内容</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={handleModalDismiss}>
              关闭
            </IonButton>
          </IonButtons>
        </IonToolbar>
        <IonToolbar>
          <IonSearchbar
            className="pdf-text-viewer-searchbar"
            value={searchText}
            onIonInput={(e) => handleSearch(e.detail.value || '')}
            placeholder="搜索内容..."
            debounce={0}
            showClearButton="always"
          />
          {matchedIndices.length > 0 && (
            <div className="match-count">
              找到 {matchedIndices.length} 个匹配项
            </div>
          )}
        </IonToolbar>
      </IonHeader>
      <IonContent 
        ref={contentRef}
        fullscreen
        className="pdf-content"
      >
        <div className="pdf-text-container">
          {textResults.map((item, index) => (
            <div 
              key={index}
              ref={(el) => (itemRefs.current[index] = el)}
              className={`text-item ${matchedIndices.includes(index) ? 'matched' : ''}`}
            >
              <div className="item-metadata">
                <span className="metadata-tag">字号: {item.fontSize}</span>
                <span className="metadata-tag">颜色: {item.color}</span>
                {item.bold && (
                  <span className="metadata-tag bold-tag">加粗</span>
                )}
              </div>
              <p
                className="item-text"
                style={{
                  color: item.color,
                  fontWeight: item.bold ? 'bold' : 'normal'
                }}
                dangerouslySetInnerHTML={{
                  __html: highlightText(item.text, debouncedSearchText)
                }}
              />
            </div>
          ))}
        </div>
      </IonContent>
    </IonModal>
  );
};

export default PdfTextViewer;

