export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface StreamingMessage {
  role: 'assistant';
  content: string;
  isStreaming: boolean;
  timestamp: string;
}

export type MessageType = Message | StreamingMessage;
