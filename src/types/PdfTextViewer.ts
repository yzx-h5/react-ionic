export interface TextResult {
  color: string;
  fontSize: number;
  text: string;
  bold: boolean;
}

export interface ColorStatistics {
  totalCharacters: number;
  uniqueColors: number;
  colorCounts: Record<string, number>;
}

export interface PdfExtractResponse {
  statusCode: number;
  message: string;
  path: string;
  timestamp: string;
  data: {
    textResults: TextResult[];
    debugInfo: any[];
    colorStatistics: ColorStatistics;
  };
}

export interface PdfTextViewerProps {
  isOpen: boolean;
  textResults: TextResult[];
  colorStatistics?: ColorStatistics;
  onClose: () => void;
}

