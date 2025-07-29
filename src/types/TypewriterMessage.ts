export interface TypewriterMessageProps {
  content: string;
  speed?: number;
  onComplete?: () => void;
}

export interface TextPart {
  type: 'text' | 'code';
  content: string;
  language?: string;
} 