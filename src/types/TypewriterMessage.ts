export interface TypewriterMessageProps {
  content: string;
  speed?: number;
  onComplete?: () => void;
  enableTypewriter?: boolean;
}

export interface TextPart {
  type: 'text' | 'code';
  content: string;
  language?: string;
} 