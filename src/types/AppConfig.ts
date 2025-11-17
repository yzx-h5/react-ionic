// 应用配置类型定义
export interface AppConfig {
  aiURL: string;
  aiImageURL: string;
  aiToken: string;
  baseURL: string;
  emailAuthToken: string;
  timeout: number;
  secretKey: string;
  dbName: string;
  storeName: string;
  maxCacheSize: number;
  apolloServicePath: string;
  appId: string;
  clusterName: string;
  namespaceName: string;
  tokenCheckInterval: number;
  mapKey: string;
  securityJsCode: string;
  weatherApiKey: string;
  weatherApiHost: string;
  weatherLocation: string;
  weatherUpdateInterval: number;
  weatherCacheKey: string;
  weatherCacheExpiry: number;
  pdfExtractURL: string;
  dracoDecoderPath: string;
  threeModelUrl: string;
}

