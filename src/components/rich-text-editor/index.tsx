import { get, set } from 'lodash';
import React, { useEffect, useRef } from 'react';
import Quill from 'quill';

const QuillEditor: React.FC<any> = ({ describe, onChange = () => {} }) => {
  const quillRef = useRef<HTMLDivElement | null>(null);
  const quillInstanceRef = useRef<Quill | null>(null);

  useEffect(() => {
    if (quillRef.current && !quillInstanceRef.current) {
      const quill = new Quill(quillRef.current, {
        theme: 'snow',
        modules: {
          toolbar: [
            [{ header: [1, 2, false] }],
            ['bold', 'italic', 'underline'],
            ['link', 'image'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['clean'],
          ],
        },
      });
      quill.root.innerHTML = describe;

      quill.on('text-change', () => {
        const content = quill.root.innerHTML;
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
      <div ref={quillRef} style={{ height: '300px' }} />
    </div>
  );
};

export default QuillEditor;
