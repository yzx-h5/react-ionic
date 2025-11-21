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


export const createSession = (data: CreateSessionRequest): Promise<CreateSessionResponse> => {
  return request.post('/ai-sessions', data);
};


export const getSessions = (params: GetSessionsRequest): Promise<GetSessionsResponse> => {
  return request.get('/ai-sessions', { params });
};


export const getSessionMessages = (params: GetSessionMessagesRequest): Promise<GetSessionMessagesResponse> => {
  
  return request.get(`/ai-sessions/${params.sessionId}/messages`, { 
    params: { page: params.page, limit: params.limit }
  });
};


export const saveMessage = (data: SaveMessageRequest): Promise<SaveMessageResponse> => {
  return request.post(`/ai-sessions/${data.sessionId}/messages`, {
    role: data.role,
    content: data.content,
    timestamp: data.timestamp
  });
};


export const updateSession = (data: UpdateSessionRequest): Promise<AiSession> => {
  const { sessionId, ...updateData } = data;
  return request.put(`/ai-sessions/${sessionId}`, updateData);
};


export const deleteSession = (data: DeleteSessionRequest): Promise<void> => {
  return request.delete(`/ai-sessions/${data.sessionId}`);
};


export const batchDeleteSessions = (sessionIds: string[]): Promise<void> => {
  return request.delete('/ai-sessions/batch', {
    data: { sessionIds }
  });
};
