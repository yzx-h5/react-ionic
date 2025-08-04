import { get, set } from 'lodash';
import React, { useEffect, useState, useCallback } from 'react';
import { useDropzone, FileRejection, DropEvent, Accept } from 'react-dropzone';
import { IonInput } from '@ionic/react';

import { deleteImage } from '@/utils/common';
import { upload, deleteById } from '@/api/upload';
import { imageGenerations } from '@/api/ai';
import { ImageGenerationRequest } from '@/types/ImageGeneration';
import './index.scss';

const UploadFile: React.FC<any> = ({ disabled, disabledLabel, fileTypes, handleChange, image, maxSize, label, type = 'thumbnail', docId, footLabel = '拖拽图片到这里，或点击选择图片', isStored = true, enableAiGeneration = false, ...props }) => {
  const [avatar, setAvatar] = useState<string>();
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [accept, setAccept] = useState<Accept | undefined>({});
  const [file, setFile] = useState<File>();
  const [currentImageId, setCurrentImageId] = useState<string | null>(null);
  
  // AI生成图片相关状态
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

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

  // 将base64转换为File对象
  const base64ToFile = (base64Data: string, filename: string): File => {
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new File([byteArray], filename, { type: 'image/png' });
  };

  // AI生成图片
  const handleAiGeneration = async () => {
    if (!aiPrompt.trim()) {
      setError('请输入图片描述');
      return;
    }

    try {
      setIsGenerating(true);
      setError(null);

      const params: ImageGenerationRequest = {
        prompt: aiPrompt,
        model: 'flux-1-schnell',
        size: '1024x1024',
        guidance_scale: 7.5,
        seed: Math.floor(Math.random() * 1000000)
      };

      const response = await imageGenerations(params);
      
      if (response.data && response.data.length > 0) {
        const base64Image = response.data[0].b64_json;
        const imageFile = base64ToFile(base64Image, `ai-generated-${Date.now()}.png`);
        
        // 设置预览图片
        setAvatar(URL.createObjectURL(imageFile));
        setFile(imageFile);

        if (isStored) {
          // 上传到后端
          setIsUploading(true);
          
          if (currentImageId) {
            const res = await deleteById({ docId: currentImageId });
            if (get(res, 'statusCode') === 200) {
              await deleteImage(currentImageId);
            }
            setCurrentImageId(null);
          }

          const formData = new FormData();
          formData.append('file', imageFile);
          const uploadRes = await upload(formData);
          const newImageId = get(uploadRes, 'data.docId');
          handleChange(newImageId);
          setCurrentImageId(newImageId);
        } else {
          handleChange(imageFile);
        }
        
        // 清空输入框
        setAiPrompt('');
      }
    } catch (err) {
      console.error('AI生成图片失败:', err);
      setError('AI生成图片失败，请重试');
    } finally {
      setIsGenerating(false);
      setIsUploading(false);
    }
  };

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
      
      {/* AI生成图片功能 */}
      {enableAiGeneration && (
        <div className='ai-generation-section'>
          <div className='ai-input-group'>
            <IonInput
              type='text'
              value={aiPrompt}
              onIonInput={(e) => setAiPrompt(e.detail.value!)}
              placeholder='可输入描述AI为您生成图片'
              className='ai-prompt-input'
              disabled={disabled || isGenerating || isUploading}
              clearInput={true}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleAiGeneration();
                }
              }}
            />
            <button
              type='button'
              onClick={handleAiGeneration}
              disabled={disabled || isGenerating || isUploading || !aiPrompt.trim()}
              className='ai-generate-btn'
            >
              {isGenerating ? '生成中...' : 'AI生成'}
            </button>
          </div>
        </div>
      )}
      
      <div
        { ...getRootProps({
          onClick: (event) => {
            if (disabled || isUploading || isGenerating) {
              event.preventDefault();
              event.stopPropagation();
            }
          },
          onDrop: (event) => {
            if (disabled || isUploading || isGenerating) {
              event.preventDefault();
              event.stopPropagation();
            }
          },
        }) }
        className={ type === 'avatar' ? 'upload-box avatar' : 'upload-box thumbnail' }
        style={ {
          cursor: disabled || isGenerating ? 'not-allowed' : 'pointer',
        } }
      >
        <input { ...getInputProps() } disabled={ disabled || isUploading || isGenerating } />
        <div className='upload-box-label'>
          { isDragActive && !isUploading && !isGenerating && !error && !disabled ? (
            <span>释放文件以上传</span>
          ) : disabled ? (
            <span>{ disabledLabel }</span>
          ) : error ? (
            <span className='error-label'>{ error }</span>
          ) : isUploading ? (
            <span className='loading-label'>上传中...</span>
          ) : isGenerating ? (
            <span className='loading-label'>AI生成中...</span>
          ) : (
            <span>{ footLabel }</span>
          ) }
        </div>
      </div>
    </div>
  );
};

export default UploadFile;
