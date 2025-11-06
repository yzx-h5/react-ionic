export interface TextResult {
  renderingMode: string;
  color: string;
  fontSize: number;
  text: string;
  bold: boolean;
}

export interface PdfTextViewerProps {
  isOpen: boolean;
  textResults: TextResult[];
  onClose: () => void;
}

