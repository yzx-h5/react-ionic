import React from 'react';
import { upload, deleteById } from '@/api/upload';
import { FilePond } from 'react-filepond';
import 'filepond/dist/filepond.min.css';
import './index.scss';

interface UploadFileProps {
  disabled?: boolean;
  footLabel?: string;
  docId?: string;
  handleChange: (value: string | null) => void;
}

const UploadFile: React.FC<UploadFileProps> = ({
  disabled,
  footLabel = '拖拽文件到这里，或点击选择',
  handleChange,
}) => {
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
                const newId = res?.data?.docId;
                if (!newId) {
                  error('上传失败');
                  return;
                }
                handleChange(newId);
                load(newId);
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
          revert: (uniqueFileId, load, error) => {
            if (!uniqueFileId) {
              handleChange(null);
              load();
              return;
            }
            deleteById({ docId: uniqueFileId })
              .then(() => {
                handleChange(null);
                load();
              })
              .catch(() => {
                error('删除失败');
              });
          },
        }}
      />
    </div>
  );
};

export default UploadFile;
