// AI会话相关类型定义

export interface AiSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  messageCount: number;
  lastMessage?: string;
}

export interface AiSessionMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  createdAt: string;
}

export interface CreateSessionRequest {
  title: string;
  userId: string;
}

export interface CreateSessionResponse {
  statusCode: number;
  message: string;
  data: {
    session: AiSession;
  };
}

export interface GetSessionsRequest {
  userId: string;
  page?: number;
  limit?: number;
}

export interface GetSessionsResponse {
  statusCode: number;
  message: string;
  data: {
    sessions: AiSession[];
    total: number;
    page: number;
    limit: number;
  };
}

export interface GetSessionMessagesRequest {
  sessionId: string;
  page?: number;
  limit?: number;
}

export interface GetSessionMessagesResponse {
  statusCode: number;
  message: string;
  data: {
    messages: AiSessionMessage[];
    total: number;
    page: number;
    limit: number;
  };
}

export interface SaveMessageRequest {
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface SaveMessageResponse {
  statusCode: number;
  message: string;
  data: {
    message: AiSessionMessage;
  };
}

export interface UpdateSessionRequest {
  sessionId: string;
  title?: string;
  lastMessage?: string;
}

export interface DeleteSessionRequest {
  sessionId: string;
}

export interface SessionLocalStorage {
  sessions: AiSession[];
  messages: { [sessionId: string]: AiSessionMessage[] };
}
