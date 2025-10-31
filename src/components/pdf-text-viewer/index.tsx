import React, { useState, useRef, useEffect, useCallback } from 'react';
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

import './index.scss';

interface TextResult {
  renderingMode: string;
  color: string;
  fontSize: number;
  text: string;
  bold: boolean;
}

interface PdfTextViewerProps {
  isOpen: boolean;
  textResults: TextResult[];
  onClose: () => void;
}

const PdfTextViewer: React.FC<PdfTextViewerProps> = ({ isOpen, textResults, onClose }) => {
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
          `<mark style="background-color: #ffeb3b; padding: 2px 0; user-select: text; -webkit-user-select: text;">${part}</mark>` : 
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
          <IonTitle>PDF 提取内容</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={handleModalDismiss}>
              关闭
            </IonButton>
          </IonButtons>
        </IonToolbar>
        <IonToolbar style={{ '--background': 'white' }}>
          <IonSearchbar
            value={searchText}
            onIonInput={(e) => handleSearch(e.detail.value || '')}
            placeholder="搜索内容..."
            debounce={0}
            showClearButton="always"
            style={{ 
              '--background': 'white',
              '--color': '#333',
              '--placeholder-color': '#999',
              '--icon-color': '#666',
              '--clear-button-color': '#666'
            } as any}
          />
          {matchedIndices.length > 0 && (
            <div style={{
              padding: '0 16px 8px',
              fontSize: '12px',
              color: '#666',
              textAlign: 'center'
            }}>
              找到 {matchedIndices.length} 个匹配项
            </div>
          )}
        </IonToolbar>
      </IonHeader>
      <IonContent 
        ref={contentRef}
        fullscreen 
        style={{ 
          '--overflow': 'scroll',
          overflowY: 'auto'
        } as any}
      >
        <div style={{ 
          padding: '8px', 
          paddingBottom: '50px',
          height: '100%',
          overflowY: 'auto'
        }}>
          {textResults.map((item, index) => (
            <div 
              key={index}
              ref={(el) => (itemRefs.current[index] = el)}
              style={{
                backgroundColor: matchedIndices.includes(index) ? '#fff9e6' : 'white',
                padding: '16px',
                marginBottom: '12px',
                borderRadius: '8px',
                boxShadow: matchedIndices.includes(index) 
                  ? '0 2px 8px rgba(255, 193, 7, 0.4)' 
                  : '0 2px 4px rgba(0, 0, 0, 0.1)',
                transition: 'all 0.3s ease'
              }}
            >
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '12px',
                paddingBottom: '8px',
                borderBottom: '1px solid #e0e0e0'
              }}>
                <span style={{
                  display: 'inline-block',
                  padding: '4px 10px',
                  backgroundColor: '#f0f0f0',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#666',
                  fontWeight: 500
                }}>字号: {item.fontSize}</span>
                <span style={{
                  display: 'inline-block',
                  padding: '4px 10px',
                  backgroundColor: '#f0f0f0',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#666',
                  fontWeight: 500
                }}>颜色: {item.color}</span>
                {item.bold && (
                  <span style={{
                    display: 'inline-block',
                    padding: '4px 10px',
                    backgroundColor: '#ff9800',
                    color: 'white',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>加粗</span>
                )}
                <span style={{
                  display: 'inline-block',
                  padding: '4px 10px',
                  backgroundColor: '#f0f0f0',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#666',
                  fontWeight: 500
                }}>模式: {item.renderingMode}</span>
              </div>
              <p
                style={{
                  color: item.color,
                  fontSize: '14px',
                  fontWeight: item.bold ? 'bold' : 'normal',
                  lineHeight: '1.8',
                  margin: '8px 0',
                  wordBreak: 'break-word',
                  whiteSpace: 'pre-wrap',
                  userSelect: 'text',
                  WebkitUserSelect: 'text',
                  cursor: 'text'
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

