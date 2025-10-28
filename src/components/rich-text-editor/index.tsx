import React, { useEffect, useRef } from 'react';
import hljs from 'highlight.js';
import Quill from 'quill';
import './index.scss';
import { QuillEditorProps } from '@/types/QuillEditorProps';
import { compressImage, extractImageFilesFromEvent, hasImageFile, filterImageFiles } from '@/utils/imageUtils';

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

  // 自定义图片处理器
  const imageHandler = () => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*');
    input.click();
    input.onchange = async () => {
      const file = input.files?.[0];
      if (file && quillInstanceRef.current) {
        try {
          const compressedBase64 = await compressImage(file);
          const range = quillInstanceRef.current.getSelection(true);
          quillInstanceRef.current.insertEmbed(range.index, 'image', compressedBase64);
          quillInstanceRef.current.setSelection(range.index + 1, 0);
        } catch (error) {
          console.error('图片压缩失败:', error);
        }
      }
    };
  };

  useEffect(() => {
    if (quillRef.current && !quillInstanceRef.current) {
      const quill = new Quill(quillRef.current, {
        theme: 'snow',
        readOnly,
        placeholder: readOnly ? '' : placeholder,
        modules: {
          syntax: { hljs },
          toolbar: {
            container: [
              [{ header: [1, 2, 3, false] }],
              ['bold', 'italic', 'underline', 'strike'],
              [{ color: [] }, { background: [] }],
              [{ list: 'ordered' }, { list: 'bullet' }],
              [{ align: [] }],
              ['link', 'image'],
              ['blockquote', 'code-block'],
              ['clean']
            ],
            handlers: {
              image: imageHandler
            }
          },
          history: {
            delay: 2000,
            maxStack: 100
          }
        }
      });
      if (describe) {
        quill.root.innerHTML = describe;
      }
      quill.on('text-change', (delta, oldDelta, source) => {
        const content = quill.root.innerHTML;
        const text = quill.getText();
        if (maxLength && text.length - 1 > maxLength) {
          const trimmedText = text.substring(0, maxLength);
          quill.setText(trimmedText);
          return;
        }
        if (required && !text.trim()) {
          setTouched(true);
          handleWarningData({
            id,
            message: requiredMessage || '此字段为必填项'
          });
        }
        onChange(content);
        if (onTextChange) {
          onTextChange(delta, oldDelta, source);
        }
      });
      quill.on('selection-change', (range, oldRange, source) => {
        if (onSelectionChange) {
          onSelectionChange(range, oldRange, source);
        }
      });

      // 处理拖拽和粘贴图片
      const handleImageDrop = async (e: Event) => {
        const files = extractImageFilesFromEvent(e);
        if (hasImageFile(files)) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
        }
        
        if (!files || files.length === 0) return;
        const imageFiles = filterImageFiles(files);
        for (const file of imageFiles) {
          try {
            const compressedBase64 = await compressImage(file);
            const range = quill.getSelection(true);
            quill.insertEmbed(range.index, 'image', compressedBase64);
            quill.setSelection(range.index + 1, 0);
          } catch (error) {
            console.error('图片压缩失败:', error);
          }
        }
      };
      const handleDragOver = (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
      };
      const editorElement = quill.root;
      editorElement.addEventListener('dragover', handleDragOver, true);
      editorElement.addEventListener('drop', handleImageDrop, true);
      editorElement.addEventListener('paste', handleImageDrop, true);

      quillInstanceRef.current = quill;
    }

    if (quillInstanceRef.current) {
      if (describe !== quillInstanceRef.current.root.innerHTML) {
        quillInstanceRef.current.root.innerHTML = describe;
      }
      quillInstanceRef.current.enable(!readOnly);
    }
  }, [describe, readOnly, onChange, onTextChange, onSelectionChange, required, maxLength, requiredMessage, setTouched, handleWarningData, id]);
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
