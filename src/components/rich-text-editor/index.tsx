import React, { useEffect, useRef } from 'react';
import hljs from 'highlight.js';
import Quill from 'quill';
import './index.scss';
import { QuillEditorProps } from '@/types/QuillEditorProps';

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
  const quillRef = useRef<HTMLDivElement | null>(null);
  const quillInstanceRef = useRef<Quill | null>(null);

  useEffect(() => {
    if (quillRef.current && !quillInstanceRef.current) {
      const quill = new Quill(quillRef.current, {
        theme: 'snow',
        readOnly,
        placeholder: readOnly ? '' : placeholder,
        modules: {
          syntax: { hljs },
          toolbar: [
            [{ header: [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ color: [] }, { background: [] }],
            [{ list: 'ordered' }, { list: 'bullet' }],
            [{ align: [] }],
            ['link', 'image'],
            ['blockquote', 'code-block'],
            ['clean']
          ],
          history: {
            delay: 2000,
            maxStack: 100
          }
        }
      });

      // 设置初始内容
      if (describe) {
        quill.root.innerHTML = describe;
      }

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
        if (required && !text.trim()) {
          setTouched(true);
          handleWarningData({
            id,
            message: requiredMessage || '此字段为必填项'
          });
        }

        // 触发回调
        onChange(content);
        if (onTextChange) {
          onTextChange(delta, oldDelta, source);
        }
      });

      // 选择变化事件
      quill.on('selection-change', (range, oldRange, source) => {
        if (onSelectionChange) {
          onSelectionChange(range, oldRange, source);
        }
      });

      quillInstanceRef.current = quill;
    }

    // 更新内容
    if (quillInstanceRef.current) {
      if (describe !== quillInstanceRef.current.root.innerHTML) {
        quillInstanceRef.current.root.innerHTML = describe;
      }
      quillInstanceRef.current.enable(!readOnly);
    }
  }, [describe, readOnly, onChange, onTextChange, onSelectionChange, required, maxLength, requiredMessage, setTouched, handleWarningData, id]);

  // 清理函数
  useEffect(() => {
    return () => {
      if (quillInstanceRef.current) {
        quillInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className={ `quill-editor-container ${readOnly ? 'readonly' : ''}` }>
      { label && (
        <div className="quill-label">
          <span className={ required ? 'required' : '' }>
            { label }
          </span>
        </div>
      ) }

      <div
        ref={ quillRef }
        className={ `rich-text-editor ${className || ''}` }
        style={ { '--editor-height': height } as React.CSSProperties }
      />

      { required && isTouched && quillInstanceRef.current && !quillInstanceRef.current.getText().trim() && (
        <div className="error-message">
          { requiredMessage || '此字段为必填项' }
        </div>
      ) }

      { showWordCount && !readOnly && quillInstanceRef.current && (
        <div className="word-count">
          <span>字符数: { quillInstanceRef.current.getText().length }</span>
          { maxLength && (
            <span className={ quillInstanceRef.current.getText().length > maxLength ? 'error' : '' }>
              / { maxLength }
            </span>
          ) }
        </div>
      ) }
    </div>
  );
};

export default QuillEditor;
