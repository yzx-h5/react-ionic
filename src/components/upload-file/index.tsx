import React, { useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { get } from 'lodash';
import { FilePond, registerPlugin } from 'react-filepond';
import FilePondPluginImagePreview from 'filepond-plugin-image-preview';

import { upload, deleteById } from '@/api/upload';
import { getImageUrl, deleteImage, saveImageToDB } from '@/utils/common';
import { useAlert } from '@/hooks/useAlert';
import { UploadFileProps } from '@/types/UploadFileProps';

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
}) => {
  const token = useSelector((state: any) => state.token) as string;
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
        // 多文件模式：这里需要父组件维护文件列表状态
        // 暂时只传递当前文件，父组件需要自己处理数组逻辑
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
        // 多文件模式：父组件需要自己处理删除逻辑
        handleChange(null);
      } else {
        // 单文件模式：设置为 null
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

  return (
    <div className="upload-file-container">
      <FilePond
        name="file"
        allowMultiple={allowMultiple}
        disabled={!!disabled}
        labelIdle={disabled ? '已禁用' : footLabel}
        credits={false}
        acceptedFileTypes={acceptedFileTypes}
        beforeAddFile={(file) => {
          if (file?.file && !validateFileType(file.file as File)) {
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
    </div>
  );
};

export default UploadFile;
