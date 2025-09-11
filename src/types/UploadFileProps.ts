export interface UploadFileProps {
    disabled?: boolean;
    footLabel?: string;
    handleChange: (value: any) => void;
    docId?: string;
    maxSize: Number;
    acceptedFileTypes?: string[]; // 支持的文件类型，例如 ['image/*', '.pdf', '.doc']
    localOnly?: boolean; // 本地模式，不上传到服务器
    allowMultiple?: boolean; // 是否允许多文件上传，默认为 false
    aiEnabled?: boolean; // 是否启用 AI 生成功能，默认为 false
  }