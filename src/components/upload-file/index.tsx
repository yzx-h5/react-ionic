import { get, set } from 'lodash';
import React, { useEffect, useState, useCallback } from 'react';
import { useDropzone, FileRejection, DropEvent, Accept } from 'react-dropzone';

import { deleteImage } from '@/utils/common';
import { upload, deleteById } from '@/api/upload';
import './index.scss';

const UploadFile: React.FC<any> = ({ disabled, disabledLabel, fileTypes, handleChange, image, maxSize, label, type = 'thumbnail', docId, footLabel = '拖拽图片到这里，或点击选择图片', isStored = true, ...props }) => {
  const [avatar, setAvatar] = useState<string>();
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [accept, setAccept] = useState<Accept | undefined>({});
  const [file, setFile] = useState<File>();
  const [currentImageId, setCurrentImageId] = useState<string | null>(null);

  useEffect(() => {
    let obj = {};
    if (fileTypes.includes('images')) {
      set(obj, 'image/*', []);
    }
    if (fileTypes.includes('pdf')) {
      set(obj, 'application/pdf', []);
    }
    if (fileTypes.includes('doc')) {
      set(obj, 'application/msword', []);
    }
    if (fileTypes.includes('docx')) {
      set(obj, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', []);
    }
    if (fileTypes.includes('audio')) {
      set(obj, 'audio/*', []);
    }
    if (fileTypes.includes('video')) {
      set(obj, 'video/*', []);
    }
    setAccept(obj);
    setCurrentImageId(docId);
  }, [fileTypes]);

  const onDrop = useCallback(
    async (acceptedFiles: File[], fileRejections: FileRejection[], event: DropEvent) => {
      if (fileRejections.length > 0) {
        const rejection = fileRejections[0];
        if (rejection.errors.length > 0) {
          setError(rejection.errors[0].message);
        }
        return;
      }

      const file = acceptedFiles[0];
      if (file) {
        if (!isStored) {
          handleChange(file);
          setFile(file);
          return file;
        }
        if (file.size > maxSize * 1024 * 1024) {
          setError(`文件大小不能超过${maxSize}MB`);
          return;
        }
        setAvatar(URL.createObjectURL(file));
        setError(null);
        try {
          setIsUploading(true);
          if (currentImageId) {
            const res = await deleteById({ docId: currentImageId });
            if (get(res, 'statusCode') === 200) {
              await deleteImage(currentImageId);
            }
            setCurrentImageId(null);
          }
          const formData = new FormData();
          formData.append('file', file);
          const res = await upload(formData);
          const newImageId = get(res, 'data.docId');
          handleChange(newImageId);
          setCurrentImageId(newImageId);
        } catch (err) {
          console.error(err);
          setError('上传失败，请重试');
        } finally {
          setIsUploading(false);
        }
      }
    },
    [currentImageId, maxSize, handleChange]
  );

  const {
    getRootProps,
    getInputProps,
    isDragActive,
  } = useDropzone({
    onDrop,
    accept,
    multiple: false,
    maxSize: maxSize * 1024 * 1024,
  });

  return (
    <div className='upload-file-body'>
      <div>
        { type === 'avatar' && <img className='avatar' src={ avatar || image || 'image/upload.png' } /> }
        { type === 'thumbnail' && <img className='thumbnail' src={ avatar || image || 'image/upload.png' } /> }
        { (type === 'pdf') &&
          <div className='pdf-viewer'>
            { file ? <iframe
              src={ URL.createObjectURL(file) }
              title='PDF Preview'
            /> :
              <img className='thumbnail' src={ 'image/upload.png' } /> }
          </div> }
      </div>
      <div
        { ...getRootProps({
          onClick: (event) => {
            if (disabled || isUploading) {
              event.preventDefault();
              event.stopPropagation();
            }
          },
          onDrop: (event) => {
            if (disabled || isUploading) {
              event.preventDefault();
              event.stopPropagation();
            }
          },
        }) }
        className={ type === 'avatar' ? 'upload-box avatar' : 'upload-box thumbnail' }
        style={ {
          cursor: disabled ? 'not-allowed' : 'pointer',
        } }
      >
        <input { ...getInputProps() } disabled={ disabled || isUploading } />
        <div className='upload-box-label'>
          { isDragActive && !isUploading && !error && !disabled ? (
            <span>释放文件以上传</span>
          ) : disabled ? (
            <span>{ disabledLabel }</span>
          ) : error ? (
            <span className='error-label'>{ error }</span>
          ) : isUploading ? (
            <span className='loading-label'>loading...</span>
          ) : (
            <span>{ footLabel }</span>
          ) }
        </div>
      </div>
    </div>
  );
};

export default UploadFile;
