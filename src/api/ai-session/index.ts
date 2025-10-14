import request from '@/utils/axios';
import {
  AiSession,
  CreateSessionRequest,
  CreateSessionResponse,
  GetSessionsRequest,
  GetSessionsResponse,
  GetSessionMessagesRequest,
  GetSessionMessagesResponse,
  SaveMessageRequest,
  SaveMessageResponse,
  UpdateSessionRequest,
  DeleteSessionRequest
} from '@/types/AiSession';

// 创建新会话
export const createSession = (data: CreateSessionRequest): Promise<CreateSessionResponse> => {
  return request.post('/ai-sessions', data);
};

// 获取用户的所有会话列表
export const getSessions = (params: GetSessionsRequest): Promise<GetSessionsResponse> => {
  return request.get('/ai-sessions', { params });
};

// 获取指定会话的消息列表
export const getSessionMessages = (params: GetSessionMessagesRequest): Promise<GetSessionMessagesResponse> => {
  // 尝试使用不同的路径避免与 POST 冲突
  return request.get(`/ai-sessions/${params.sessionId}/messages`, { 
    params: { page: params.page, limit: params.limit }
  });
};

// 保存消息到会话
export const saveMessage = (data: SaveMessageRequest): Promise<SaveMessageResponse> => {
  return request.post(`/ai-sessions/${data.sessionId}/messages`, {
    role: data.role,
    content: data.content,
    timestamp: data.timestamp
  });
};

// 更新会话信息
export const updateSession = (data: UpdateSessionRequest): Promise<AiSession> => {
  const { sessionId, ...updateData } = data;
  return request.put(`/ai-sessions/${sessionId}`, updateData);
};

// 删除会话
export const deleteSession = (data: DeleteSessionRequest): Promise<void> => {
  return request.delete(`/ai-sessions/${data.sessionId}`);
};

// 批量删除会话
export const batchDeleteSessions = (sessionIds: string[]): Promise<void> => {
  return request.delete('/ai-sessions/batch', {
    data: { sessionIds }
  });
};
