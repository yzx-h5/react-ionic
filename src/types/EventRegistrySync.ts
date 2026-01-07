export interface SyncArticlesResult {
  total: number;
  success: number;
  failed: number;
  durationMs: number;
  failedIds: string[];
}

export interface SyncArticlesResponse {
  statusCode: number;
  message: string;
  data: SyncArticlesResult;
}

