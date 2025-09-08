import React from 'react';
import { useSelector } from 'react-redux';
import { get } from 'lodash';
import config from '@/config';
import { upload, deleteById } from '@/api/upload';
import { getImageUrl, deleteImage, saveImageToDB } from '@/utils/common';
import { FilePond, registerPlugin } from 'react-filepond';
import FilePondPluginImagePreview from 'filepond-plugin-image-preview';
import 'filepond/dist/filepond.min.css';
import 'filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css';
import './index.scss';

interface UploadFileProps {
  disabled?: boolean;
  footLabel?: string;
  handleChange: (value: any) => void;
  UploadFile?: string;
  docId?: string;
  maxSize: Number
}

const UploadFile: React.FC<UploadFileProps> = ({
  disabled,
  footLabel = '拖拽文件到这里，或点击选择',
  handleChange,
  docId,
}) => {
  registerPlugin(FilePondPluginImagePreview);
  const token = useSelector((state: any) => state.token) as string;
  const { baseURL } = config;
  const initialFilesInjectedRef = React.useRef(false);
  React.useEffect(() => {
    initialFilesInjectedRef.current = true;
  }, []);
  return (
    <div className="upload-file-container">
      <FilePond
        name="file"
        allowMultiple={false}
        disabled={!!disabled}
        labelIdle={disabled ? '已禁用' : footLabel}
        credits={false}
        server={{
          process: (
            _fieldName,
            file,
            _metadata,
            load,
            error,
            _progress,
            abort
          ) => {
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
                handleChange(newId);
                load(newId);
                // 将当前上传文件转为 DataURL 并缓存到 IndexedDB
                try {
                  const reader = new FileReader();
                  reader.onloadend = async () => {
                    const dataUrl = reader.result as string;
                    if (dataUrl) {
                      await saveImageToDB(String(newId), dataUrl);
                    }
                  };
                  reader.readAsDataURL(file as Blob);
                } catch (e) {
                  // 忽略缓存失败，不影响正常流程
                }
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
            try {
              if (!source) {
                error('无效的文件');
                return;
              }
              const controller = new AbortController();
              (async () => {
                try {
                  const dataUrl = await getImageUrl(String(source), token);
                  // 估算大小用于显示进度（data URL 长度近似为字节数的 1.37 倍），这里只做完成态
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
            } catch (e) {
              error('加载失败');
            }
          },
          // 某些场景（例如通过 files 以 local 方式初始化的文件）点击删除会触发 remove
          remove: (source: any, load: () => void, error: (errorText: string) => void) => {
            const docIdToDelete: string | undefined = typeof source === 'string' ? source : source?.serverId || source?.source;
            if (!docIdToDelete) {
              handleChange(null);
              load();
              return;
            }
            deleteById({ docId: docIdToDelete })
              .then(() => {
                handleChange(null);
                // 同步删除 IndexedDB 缓存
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
                // 同步删除 IndexedDB 缓存
                deleteImage(String(uniqueFileId));
                load();
              })
              .catch(() => {
                error('删除失败');
              });
          },
        }}
        {...(docId && !initialFilesInjectedRef.current
          ? { files: ([{ source: docId, options: { type: 'local' } }] as any) }
          : {})}
      />
    </div>
  );
};

export default UploadFile;
