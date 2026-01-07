export interface EventRegistryConfig {
  _id?: string;
  key: string;
  articlesPage: number;
  articlesCount: number;
  triggerTime: string;
  maxConcurrency: number;
  processIntervalMs: number;
  enabled: boolean;
  createdTime?: string;
  updateTime?: string;
  __v?: number;
  lastTriggeredDate?: string;
}

export interface EventRegistryConfigResponse {
  statusCode: number;
  message: string;
  data: EventRegistryConfig;
}

