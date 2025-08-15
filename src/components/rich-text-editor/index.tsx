import React, { useEffect, useState, useRef } from 'react';
import hljs from 'highlight.js';
import Quill from 'quill';
import { IonButton, IonIcon, IonAlert } from '@ionic/react';
import { chevronDown } from 'ionicons/icons';

import './index.scss';
import { QuillEditorProps } from '@/types/QuillEditorProps';
import { fontOptions, headerOptions, sizeOptions } from '@/types/RichTextEditor';

// 注册自定义字体
const Font = Quill.import('formats/font') as any;
Font.whitelist = ['serif', 'monospace', 'SimSun', 'SimHei', 'Microsoft-YaHei', 'KaiTi', 'FangSong'];
Quill.register(Font, true);

const QuillEditor: React.FC<QuillEditorProps> = ({
  id,
  className,
  describe = '',
  label,
  required,
  isTouched,
  onChange = () => { },
  onTextChange,
  onSelectionChange,
  requiredMessage,
  setTouched = () => { },
  handleWarningData = () => { },
  readOnly = false,
  placeholder = '请输入内容...',
  maxLength,
  showWordCount = false,
  height = '200px',
  ...props
}) => {
  const [error, setError] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [showFontAlert, setShowFontAlert] = useState(false);
  const [showHeaderAlert, setShowHeaderAlert] = useState(false);
  const [showSizeAlert, setShowSizeAlert] = useState(false);
  const [currentFont, setCurrentFont] = useState('Sans Serif');
  const [currentHeader, setCurrentHeader] = useState('正文');
  const [currentSize, setCurrentSize] = useState('普通');
  const quillRef = useRef<HTMLDivElement | null>(null);
  const quillInstanceRef = useRef<Quill | null>(null);

  // 处理字体选择
  const handleFontChange = (fontValue: string) => {
    if (quillInstanceRef.current) {
      const selection = quillInstanceRef.current.getSelection();
      if (selection) {
        if (selection.length > 0) {
          // 如果有选中文本，应用字体到选中的文本
          quillInstanceRef.current.formatText(selection.index, selection.length, 'font', fontValue || false);
        } else {
          // 如果没有选中文本，设置当前位置的字体格式
          quillInstanceRef.current.format('font', fontValue || false);
        }
      }
      
      // 更新当前字体显示
      const selectedFont = fontOptions.find(option => option.value === fontValue);
      setCurrentFont(selectedFont ? selectedFont.text : 'Sans Serif');
    }
    setShowFontAlert(false);
  };

  // 处理标题选择
  const handleHeaderChange = (headerValue: string) => {
    if (quillInstanceRef.current) {
      // 将字符串转换为正确的值类型
      const actualValue = headerValue === 'false' ? false : parseInt(headerValue);
      
      const selection = quillInstanceRef.current.getSelection();
      if (selection) {
        if (selection.length > 0) {
          // 如果有选中文本，应用标题到选中的文本
          quillInstanceRef.current.formatText(selection.index, selection.length, 'header', actualValue);
        } else {
          // 如果没有选中文本，设置当前位置的标题格式
          quillInstanceRef.current.format('header', actualValue);
        }
      }
      
      // 更新当前标题显示
      const selectedHeader = headerOptions.find(option => option.value === actualValue);
      setCurrentHeader(selectedHeader ? selectedHeader.text : '正文');
    }
    setShowHeaderAlert(false);
  };

  // 处理字体大小选择
  const handleSizeChange = (sizeValue: string) => {
    if (quillInstanceRef.current) {
      // 将字符串转换为正确的值类型
      const actualValue = sizeValue === 'false' ? false : sizeValue;
      
      const selection = quillInstanceRef.current.getSelection();
      if (selection) {
        if (selection.length > 0) {
          // 如果有选中文本，应用字体大小到选中的文本
          quillInstanceRef.current.formatText(selection.index, selection.length, 'size', actualValue);
        } else {
          // 如果没有选中文本，设置当前位置的字体大小格式
          quillInstanceRef.current.format('size', actualValue);
        }
      }
      
      // 更新当前字体大小显示
      const selectedSize = sizeOptions.find(option => option.value === actualValue);
      setCurrentSize(selectedSize ? selectedSize.text : '普通');
    }
    setShowSizeAlert(false);
  };

  useEffect(() => {
    if (quillRef.current && !quillInstanceRef.current) {
      const quill = new Quill(quillRef.current, {
        theme: 'snow',
        readOnly,
        placeholder: readOnly? '':placeholder,
        formats: ['header', 'font', 'size', 'bold', 'italic', 'underline', 'strike', 'color', 'background', 'script', 'list', 'indent', 'direction', 'align', 'blockquote', 'code-block', 'link', 'image', 'video'],
        modules: {
          syntax: { hljs },
          toolbar: readOnly ? false : [
            // [{ header: [1, 2, 3, 4, 5, 6, false] }],
            // [{ size: ['small', false, 'large', 'huge'] }], // 字体大小
            ['bold', 'italic', 'underline', 'strike'], // 加粗、斜体、下划线、删除线
            [{ color: [] }, { background: [] }], // 字体颜色和背景色
            [{ script: 'sub' }, { script: 'super' }], // 上标、下标
            [{ list: 'ordered' }, { list: 'bullet' }], // 有序列表、无序列表
            [{ indent: '-1' }, { indent: '+1' }], // 缩进控制
            [{ direction: 'rtl' }], // 文本方向
            [{ align: [] }], // 对齐方式
            ['blockquote', 'code-block'], // 引用、代码块
            ['link', 'image', 'video'], // 链接、图片、视频
            ['clean'], // 清除格式
          ],
          history: { // 添加历史记录功能
            delay: 2000,
            maxStack: 500,
            userOnly: true
          },
          clipboard: { // 改进剪贴板功能
            matchVisual: false
          }
        },
      });
      
      // 设置初始内容
      if (describe) {
        quill.root.innerHTML = describe;
      }
      
      // 计算字数和字符数的辅助函数
      const updateCounts = () => {
        const text = quill.getText();
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const chars = text.length - 1; // 减去Quill自动添加的换行符
        setWordCount(words);
        setCharCount(chars);
      };
      
      // 文本变化事件
      quill.on('text-change', (delta, oldDelta, source) => {
        const content = quill.root.innerHTML;
        const text = quill.getText();
        
        // 字数限制检查
        if (maxLength && text.length - 1 > maxLength) {
          const trimmedText = text.substring(0, maxLength);
          quill.setText(trimmedText);
          return;
        }
        
        // 必填验证
        const isRequiredError = required && !text.trim();
        if (isRequiredError) {
          setTouched(true);
          setError(requiredMessage || '此字段为必填项');
          handleWarningData({ id, message: requiredMessage || '此字段为必填项' });
        } else {
          setError('');
        }
        
        // 更新字数统计
        updateCounts();
        
        // 触发回调
        onChange(content);
        if (onTextChange) {
          onTextChange(delta, oldDelta, source);
        }
      });
      
      // 选择变化事件
      quill.on('selection-change', (range, oldRange, source) => {
        if (range) {
          // 获取当前选中位置的格式
          const format = quill.getFormat(range);
          
          // 更新字体显示
          if (format.font) {
            const selectedFont = fontOptions.find(option => option.value === format.font);
            setCurrentFont(selectedFont ? selectedFont.text : 'Sans Serif');
          } else {
            setCurrentFont('Sans Serif');
          }
          
          // 更新标题显示
          if (format.header) {
            const selectedHeader = headerOptions.find(option => option.value === format.header);
            setCurrentHeader(selectedHeader ? selectedHeader.text : '正文');
          } else {
            setCurrentHeader('正文');
          }
          
          // 更新字体大小显示
          if (format.size) {
            const selectedSize = sizeOptions.find(option => option.value === format.size);
            setCurrentSize(selectedSize ? selectedSize.text : '普通');
          } else {
            setCurrentSize('普通');
          }
        }
        
        // 调用原有的回调
        if (onSelectionChange) {
          onSelectionChange(range, oldRange, source);
        }
      });
      
      // 初始字数统计
      updateCounts();
      quillInstanceRef.current = quill;
    }

    if (quillInstanceRef.current) {
      if (describe !== quillInstanceRef.current.root.innerHTML) {
        quillInstanceRef.current.root.innerHTML = describe;
      }
      quillInstanceRef.current.enable(!readOnly);
    }
  }, [onChange, readOnly]);

  // 清理observer和DOM元素
  useEffect(() => {
    return () => {
      // 清理可能存在的cloned picker options
      document.querySelectorAll('.ql-picker-options').forEach(option => {
        if (option.parentElement === document.body) {
          option.remove();
        }
      });
    };
  }, []);

  return (
    <div
      className={ `quill-required-body ${readOnly && 'quill-readonly-body'}` }
    >
      { label && (
        <div className='quill-header'>
          <div className={ `input-label ${required && 'quill-required-label'}` }>
            { label }
          </div>
          { showWordCount && !readOnly && (
            <div className='word-count'>
              <span className='count-item'>字符: {charCount}</span>
              { maxLength && (
                <span className={`count-item ${charCount > maxLength ? 'count-error' : ''}`}>
                  / {maxLength}
                </span>
              )}
              <span className='count-item'>词数: {wordCount}</span>
            </div>
          )}
        </div>
      )}
      
      {/* 自定义工具栏 - 只在非只读模式显示 */}
      {!readOnly && (
        <div className='custom-toolbar'>
          <IonButton 
            fill='outline' 
            size='small' 
            className='selector-btn'
            onClick={() => setShowHeaderAlert(true)}
          >
            <span className='btn-text'>{currentHeader}</span>
            <IonIcon icon={chevronDown} slot='end' />
          </IonButton>
          
          <IonButton 
            fill='outline' 
            size='small' 
            className='selector-btn'
            onClick={() => setShowSizeAlert(true)}
          >
            <span className='btn-text'>{currentSize}</span>
            <IonIcon icon={chevronDown} slot='end' />
          </IonButton>
          
          <IonButton 
            fill='outline' 
            size='small' 
            className='selector-btn'
            onClick={() => setShowFontAlert(true)}
          >
            <span className='btn-text'>{currentFont}</span>
            <IonIcon icon={chevronDown} slot='end' />
          </IonButton>
        </div>
      )}
      
      <div 
        ref={ quillRef } 
        className={ `rich-text-editor ${className || ''} ${readOnly ? 'quill-readonly' : ''}` }
        style={{ '--editor-height': height } as React.CSSProperties}
      />
      
      { (error && isTouched) && <span className='error-label'>{ error }</span> }
      
      { showWordCount && !readOnly && !label && (
        <div className='word-count-bottom'>
          <span className='count-item'>字符: {charCount}</span>
          { maxLength && (
            <span className={`count-item ${charCount > maxLength ? 'count-error' : ''}`}>
              / {maxLength}
            </span>
          )}
          <span className='count-item'>词数: {wordCount}</span>
        </div>
      )}

      {/* 标题选择弹窗 */}
      <IonAlert
        isOpen={showHeaderAlert}
        onDidDismiss={() => setShowHeaderAlert(false)}
        mode='md'
        header='选择标题'
        inputs={headerOptions.map(option => ({
          name: 'header',
          type: 'radio' as const,
          label: option.text,
          value: String(option.value),
          checked: currentHeader === option.text
        }))}
        buttons={[
          {
            text: '取消',
            role: 'cancel'
          },
          {
            text: '确定',
            handler: (data) => {
              if (data !== undefined) {
                handleHeaderChange(data);
              }
            }
          }
        ]}
      />

      {/* 字体大小选择弹窗 */}
      <IonAlert
        isOpen={showSizeAlert}
        onDidDismiss={() => setShowSizeAlert(false)}
        mode='md'
        header='选择字体大小'
        inputs={sizeOptions.map(option => ({
          name: 'size',
          type: 'radio' as const,
          label: option.text,
          value: String(option.value),
          checked: currentSize === option.text
        }))}
        buttons={[
          {
            text: '取消',
            role: 'cancel'
          },
          {
            text: '确定',
            handler: (data) => {
              if (data !== undefined) {
                handleSizeChange(data);
              }
            }
          }
        ]}
      />

      {/* 字体选择弹窗 */}
      <IonAlert
        isOpen={showFontAlert}
        onDidDismiss={() => setShowFontAlert(false)}
        header='选择字体'
        mode='md'
        inputs={fontOptions.map(option => ({
          name: 'font',
          type: 'radio' as const,
          label: option.text,
          value: option.value,
          checked: currentFont === option.text
        }))}
        buttons={[
          {
            text: '取消',
            role: 'cancel'
          },
          {
            text: '确定',
            handler: (data) => {
              if (data !== undefined) {
                handleFontChange(data);
              }
            }
          }
        ]}
      />
    </div>
  );
};

export default QuillEditor;
