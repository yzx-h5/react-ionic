import React, { useRef, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { get } from 'lodash';
import { FilePond, registerPlugin } from 'react-filepond';
import FilePondPluginImagePreview from 'filepond-plugin-image-preview';
import { IonButton, IonIcon, IonInput, IonItem, IonSpinner } from '@ionic/react';
import { sparkles } from 'ionicons/icons';

import { upload, deleteById } from '@/api/upload';
import { getImageUrl, deleteImage, saveImageToDB } from '@/utils/common';
import { useAlert } from '@/hooks/useAlert';
import { UploadFileProps } from '@/types/UploadFileProps';
import { imageGenerations } from '@/api/ai';

import 'filepond/dist/filepond.min.css';
import 'filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css';
import './index.scss';

// 注册插件
registerPlugin(FilePondPluginImagePreview);

const UploadFile: React.FC<UploadFileProps> = ({
  disabled,
  footLabel = '拖拽文件到这里，或点击选择',
  handleChange,
  docId,
  acceptedFileTypes,
  localOnly = false,
  allowMultiple = false,
  aiEnabled = false,
}) => {
  const token = useSelector((state: any) => state.token) as string;
  const pondRef = useRef<any>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const { showAlert } = useAlert();
  const initialFilesInjectedRef = useRef(false);

  useEffect(() => {
    initialFilesInjectedRef.current = true;
  }, []);

  /**
   * 验证文件类型
   */
  const validateFileType = (file: File): boolean => {
    if (!acceptedFileTypes?.length) return true;

    return acceptedFileTypes.some(type => {
      if (type.startsWith('.')) {
        return file.name.toLowerCase().endsWith(type.toLowerCase());
      }
      if (type.includes('*')) {
        const pattern = type.replace('*', '.*');
        return new RegExp(`^${pattern}$`).test(file.type);
      }
      return file.type === type;
    });
  };

  /**
   * 处理文件添加
   */
  const handleFileAdd = (error: any, file: any) => {
    if (error) {
      console.error('文件添加失败:', error);
      return;
    }
    if (localOnly && file?.file) {
      if (allowMultiple) {
        handleChange(file.file);
      } else {
        // 单文件模式：传递单个文件
        handleChange(file.file);
      }
    }
  };

  /**
   * 处理文件删除
   */
  const handleFileRemove = (error: any, file: any) => {
    if (error) {
      console.error('文件删除失败:', error);
      return;
    }
    if (localOnly) {
      if (allowMultiple) {
        handleChange(null);
      } else {
        handleChange(null);
      }
    }
  };

  /**
   * 处理文件更新（多文件模式）
   */
  const handleUpdateFiles = (files: any[]) => {
    if (localOnly && allowMultiple) {
      const fileObjects = files.map(fileItem => fileItem.file).filter(Boolean);
      handleChange(fileObjects);
    }
  };

  /**
   * 缓存文件到 IndexedDB
   */
  const cacheFileToDB = async (fileId: string, file: Blob) => {
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUrl = reader.result as string;
        if (dataUrl) {
          await saveImageToDB(fileId, dataUrl);
        }
      };
      reader.readAsDataURL(file);
    } catch (e) {
      // 忽略缓存失败，不影响正常流程
    }
  };

  const base64ToFile = (b64Data: string, fileName = 'ai-image.jpg', contentType = 'image/jpeg'): File => {
    const byteString = atob(b64Data);
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const intArray = new Uint8Array(arrayBuffer);
    for (let i = 0; i < byteString.length; i += 1) {
      intArray[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([intArray], { type: contentType });
    return new File([blob], fileName, { type: contentType });
  };

  const handleGenerate = async () => {
    if (!prompt || disabled) return;
    try {
      setIsGenerating(true);
      const res = await imageGenerations({
        prompt,
        model: 'flux-1-schnell',
        size: '1024x1024',
        guidance_scale: 7.5,
        seed: 42,
      } as any);

      const first = res?.data?.[0];
      if (!first?.b64_json) {
        showAlert('生成失败，请稍后重试');
        return;
      }

      const fileType = first?.type || 'image/jpeg';
      const fileName = `ai-${Date.now()}.${fileType.split('/')[1] || 'jpg'}`;
      const file = base64ToFile(first.b64_json, fileName, fileType);

      // 将文件加入 FilePond 队列
      if (pondRef.current?.addFile) {
        await pondRef.current.addFile(file);
      }

      // localOnly 模式下，沿用现有回调
      if (localOnly) {
        if (allowMultiple) {
          // 在 onupdatefiles 中会聚合，这里无需额外处理
        } else {
          handleChange(file);
        }
      }
    } catch (e) {
      showAlert('生成失败，请稍后重试');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className='upload-file-container'>
      <FilePond
        ref={pondRef}
        name='file'
        allowMultiple={allowMultiple}
        disabled={!!disabled}
        labelIdle={disabled ? '已禁用' : footLabel}
        credits={false}
        acceptedFileTypes={acceptedFileTypes}
        beforeAddFile={({ file }) => {
          if (get(file, 'lastModified') && !validateFileType(file as File)) {
            showAlert('不支持的文件类型，请选择正确的文件格式');
            return false;
          }
          return true;
        }}
        onaddfile={handleFileAdd}
        onremovefile={handleFileRemove}
        onupdatefiles={handleUpdateFiles}
        server={localOnly ? null : {
          process: (_fieldName, file, _metadata, load, error, _progress, abort) => {
            const controller = new AbortController();
            const formData = new FormData();
            formData.append('file', file as Blob);

            upload(formData)
              .then((res: any) => {
                const newId = get(res, 'data.docId');
                if (!newId) {
                  error('上传失败');
                  return;
                }

                if (allowMultiple) {
                  // 多文件模式：需要获取当前已上传的文件列表
                  // 这里简化处理，实际使用时可能需要从父组件传入当前文件列表
                  handleChange(newId);
                } else {
                  // 单文件模式
                  handleChange(newId);
                }

                load(newId);
                cacheFileToDB(String(newId), file as Blob);
              })
              .catch(() => {
                error('上传失败，请重试');
              });

            return {
              abort: () => {
                controller.abort();
                abort();
              },
            } as any;
          },
          load: (source, load, error, progress) => {
            if (!source) {
              error('无效的文件');
              return;
            }

            const controller = new AbortController();
            (async () => {
              try {
                const dataUrl = await getImageUrl(String(source), token);
                const total = dataUrl.length;
                progress?.(true, total || 1, total || 1);
                const res = await fetch(dataUrl, { signal: controller.signal });
                const blob = await res.blob();
                load(blob);
              } catch (e) {
                error('加载失败');
              }
            })();

            return {
              abort: () => controller.abort(),
            } as any;
          },
          remove: (source: any, load: () => void, error: (errorText: string) => void) => {
            const docIdToDelete = typeof source === 'string' ? source : source?.serverId || source?.source;
            if (!docIdToDelete) {
              handleChange(null);
              load();
              return;
            }

            deleteById({ docId: docIdToDelete })
              .then(() => {
                handleChange(null);
                deleteImage(docIdToDelete);
                load();
              })
              .catch(() => {
                error('删除失败');
              });
          },
          revert: (uniqueFileId, load, error) => {
            if (!uniqueFileId) {
              handleChange(null);
              load();
              return;
            }

            deleteById({ docId: uniqueFileId })
              .then(() => {
                handleChange(null);
                deleteImage(String(uniqueFileId));
                load();
              })
              .catch(() => {
                error('删除失败');
              });
          },
        }}
        {...(docId && !initialFilesInjectedRef.current && {
          files: [{ source: docId, options: { type: 'local' } }] as any
        })}
      />
      {aiEnabled && (
        <div className='ai-generate-bar'>
          <IonItem className='ai-input-item' lines='none'>
            <IonInput
              placeholder='输入提示词AI生成图片'
              clearInput={true}
              value={prompt}
              onIonChange={(e) => setPrompt(e.detail.value || '')}
              disabled={!!disabled || isGenerating}
            />
          </IonItem>
          <IonButton
            className='ai-generate-button'
            color='primary'
            size='small'
            onClick={handleGenerate}
            disabled={!!disabled || isGenerating || !prompt}
          >
            {isGenerating ? (
              <>
                <IonSpinner name='dots' className='ai-generate-spinner' />
                生成中
              </>
            ) : (
              <>
                <IonIcon slot='start' icon={sparkles} />
                生成图片
              </>
            )}
          </IonButton>
        </div>
      )}
    </div>
  );
};

export default UploadFile;
