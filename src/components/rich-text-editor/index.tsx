import React, { useEffect, useState, useRef } from 'react';
import hljs from 'highlight.js';
import Quill from 'quill';

import './index.scss';

const QuillEditor: React.FC<any> = ({ id, className,  describe, label, required, isTouched, onChange = () => {} ,  requiredMassage, setTouched = () => { }, handleWarningData = () => { },  ...props}) => {
  const [error, setError] = useState('');
  const quillRef = useRef<HTMLDivElement | null>(null);
  const quillInstanceRef = useRef<Quill | null>(null);

  useEffect(() => {
    if (quillRef.current && !quillInstanceRef.current) {
      const quill = new Quill(quillRef.current, {
        theme: 'snow',
        modules: {
          syntax: { hljs },
          toolbar: [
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
          setError(requiredMassage);
          handleWarningData({ id, message: requiredMassage });
        }
        onChange(content);
      });

      quillInstanceRef.current = quill;
    }

    if (quillInstanceRef.current &&  describe !== quillInstanceRef.current.root.innerHTML) {
      quillInstanceRef.current.root.innerHTML =  describe;
    }
  }, [onChange]);

  return (
    <div>
      { label && <div 
        className={ `input-label ${required && 'quill-required-label'}` }
      >{label}</div>
      }
      <div ref={quillRef} className={className} />
      { (error && isTouched) && <span style={ { color: 'red', fontSize: '12px' } }>{ error }</span> }
    </div>
  );
};

export default QuillEditor;
