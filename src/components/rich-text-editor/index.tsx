import React, { useEffect, useState, useRef } from 'react';
import hljs from 'highlight.js';
import Quill from 'quill';

import './index.scss';

const QuillEditor: React.FC<any> = ({
  id,
  className,
  describe,
  label,
  required,
  isTouched,
  onChange = () => { },
  requiredMessage,
  setTouched = () => { },
  handleWarningData = () => { },
  readOnly = false,
  ...props
}) => {
  const [error, setError] = useState('');
  const quillRef = useRef<HTMLDivElement | null>(null);
  const quillInstanceRef = useRef<Quill | null>(null);

  useEffect(() => {
    if (quillRef.current && !quillInstanceRef.current) {
      const quill = new Quill(quillRef.current, {
        theme: 'snow',
        readOnly,
        modules: {
          syntax: { hljs },
          toolbar: readOnly ? false : [
            [{ header: [1, 2, false] }],
            ['bold', 'italic', 'underline'],
            ['link', 'image'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['code-block'],
            [{ color: [] }, { background: [] }],
            ['clean'],
          ],
        },
      });
      quill.root.innerHTML = describe;
      quill.on('text-change', () => {
        const content = quill.root.innerHTML;
        const isRequiredError = required && !content;
        if (isRequiredError) {
          setTouched(true);
          setError(requiredMessage);
          handleWarningData({ id, message: requiredMessage });
        }
        onChange(content);
      });

      quillInstanceRef.current = quill;
    }

    if (quillInstanceRef.current) {
      if (describe !== quillInstanceRef.current.root.innerHTML) {
        quillInstanceRef.current.root.innerHTML = describe;
      }
      quillInstanceRef.current.enable(!readOnly);
    }
  }, [onChange, readOnly]);

  return (
    <div
      className={ `quill-required-body ${readOnly && 'quill-readonly-body'}` }
    >
      { label && <div
        className={ `input-label ${required && 'quill-required-label'}` }
      >{ label }</div>
      }
      <div ref={ quillRef } className={ `${className} ${readOnly ? 'quill-readonly' : ''}` } />
      { (error && isTouched) && <span className='error-label'>{ error }</span> }
    </div>
  );
};

export default QuillEditor;
