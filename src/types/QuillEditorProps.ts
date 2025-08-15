export interface QuillEditorProps {
    id?: string;
    className?: string;
    describe?: string;
    label?: string;
    required?: boolean;
    isTouched?: boolean;
    onChange?: (content: string) => void;
    onTextChange?: (delta: any, oldDelta: any, source: string) => void;
    onSelectionChange?: (range: any, oldRange: any, source: string) => void;
    requiredMessage?: string;
    setTouched?: (touched: boolean) => void;
    handleWarningData?: (data: any) => void;
    readOnly?: boolean;
    placeholder?: string;
    maxLength?: number;
    showWordCount?: boolean;
    height?: string;
    [key: string]: any;
  }
  