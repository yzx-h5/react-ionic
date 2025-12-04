import React, { useEffect, useRef } from 'react';
import hljs from 'highlight.js';
import { marked } from 'marked';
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
  const insertMarkdownIntoEditor = async (quill: Quill, file: File) => {
    try {
      const markdownText = await file.text();
      const html = await marked.parse(markdownText);
      quill.setContents([]);
      quill.clipboard.dangerouslyPasteHTML(0, html);
      quill.setSelection(quill.getLength(), 0);
    } catch (error) {
      console.error('Markdown 文件解析失败:', error);
    }
  };

  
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
      let savedScrollTopForCodeBlock = 0;
      let isRestoringScrollForCodeBlock = false;
      
      quill.on('selection-change', (range, oldRange, source) => {
        if (isRestoringScrollForCodeBlock && source === 'user') {
          requestAnimationFrame(() => {
            window.scrollTo(0, savedScrollTopForCodeBlock);
            setTimeout(() => {
              window.scrollTo(0, savedScrollTopForCodeBlock);
              isRestoringScrollForCodeBlock = false;
            }, 0);
          });
        }
        if (onSelectionChange) {
          onSelectionChange(range, oldRange, source);
        }
      });

      
      const handleFileDropOrPaste = async (e: Event) => {
        const files = extractImageFilesFromEvent(e);
        if (!files || files.length === 0) return;

        const fileArray = Array.from(files);
        const markdownFiles = fileArray.filter((file) => file.type === 'text/markdown' || file.name.toLowerCase().endsWith('.md'));
        const imageFiles = filterImageFiles(files);
        const shouldPreventDefault = markdownFiles.length > 0 || hasImageFile(files);

        if (shouldPreventDefault) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
        }

        for (const file of markdownFiles) {
          await insertMarkdownIntoEditor(quill, file);
        }

        for (const file of imageFiles) {
          try {
            const compressedBase64 = await compressImage(file);
            const range = quill.getSelection(true);
            const insertIndex = range ? range.index : quill.getLength();
            quill.insertEmbed(insertIndex, 'image', compressedBase64);
            quill.setSelection(insertIndex + 1, 0);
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
      editorElement.addEventListener('drop', handleFileDropOrPaste, true);
      editorElement.addEventListener('paste', handleFileDropOrPaste, true);

      const toolbar = quill.getModule('toolbar') as any;
      const toolbarContainer = toolbar?.container as HTMLElement | undefined;
      if (toolbarContainer) {
        const saveScrollPosition = () => {
          savedScrollTopForCodeBlock = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop;
        };
        
        const restoreScrollPosition = () => {
          isRestoringScrollForCodeBlock = true;
          requestAnimationFrame(() => {
            window.scrollTo(0, savedScrollTopForCodeBlock);
            setTimeout(() => {
              window.scrollTo(0, savedScrollTopForCodeBlock);
            }, 0);
            setTimeout(() => {
              window.scrollTo(0, savedScrollTopForCodeBlock);
              isRestoringScrollForCodeBlock = false;
            }, 50);
          });
        };
        
        const handlePickerScroll = (e: Event) => {
          e.stopPropagation();
        };
        
        const processedPickers = new WeakSet<HTMLElement>();
        const registerPicker = (pickerEl: HTMLElement) => {
          if (processedPickers.has(pickerEl)) {
            return;
          }
          processedPickers.add(pickerEl);

          pickerEl.addEventListener('wheel', handlePickerScroll, { passive: true, capture: true });
          pickerEl.addEventListener('scroll', handlePickerScroll, { passive: true, capture: true });
          pickerEl.addEventListener('touchmove', handlePickerScroll, { passive: true, capture: true });

          const pickerItems = pickerEl.querySelectorAll('.ql-picker-item');
          pickerItems.forEach((item: Element) => {
            item.addEventListener('mousedown', () => {
              saveScrollPosition();
            }, { capture: true });

            item.addEventListener('click', () => {
              saveScrollPosition();
              setTimeout(() => {
                restoreScrollPosition();
              }, 10);
            }, { capture: true });
          });
        };

        const autoRegisterExistingPickers = () => {
          const pickerOptions = toolbarContainer.querySelectorAll('.ql-picker-options');
          pickerOptions.forEach((picker) => registerPicker(picker as HTMLElement));
        };

        const observer = new MutationObserver(() => {
          autoRegisterExistingPickers();
        });
        
        autoRegisterExistingPickers();

        observer.observe(toolbarContainer, {
          childList: true,
          subtree: true
        });
        
        const codeBlockPicker = toolbarContainer.querySelector('.ql-code-block');
        if (codeBlockPicker) {
          codeBlockPicker.addEventListener('click', () => {
            saveScrollPosition();
          });
        }
      }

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
