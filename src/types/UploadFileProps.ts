export interface UploadFileProps {
    disabled?: boolean;
    footLabel?: string;
    handleChange: (value: any) => void;
    docId?: string;
    maxSize: Number;
    acceptedFileTypes?: string[]; 
    localOnly?: boolean; 
    allowMultiple?: boolean; 
    aiEnabled?: boolean; 
  }