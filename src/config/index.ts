const config = {
  aiURL: 'https://ai.gitee.com/api/serverless/codegeex4-all-9b/chat/completions',
  aiImageURL: 'https://ai.gitee.com/v1/images/generations',
  aiToken: 'NGQQVSD8UYS5ZB53PLNKBVHTMUZTNFIQCSUAUKAA',
  baseURL: 'https://reactnest.asia/api',
  // baseURL: 'http://192.168.31.138:4000',
  emailAuthToken: 'jqeehdacckaojlopnb~~',
  timeout: 60000,
  secretKey: '1qaz@WSX',
  dbName: 'imageCacheDB',
  storeName: 'images',
  maxCacheSize: 100,
  apolloServicePath: '/apollo/configfiles/json',
  appId: '005',
  clusterName: 'default',
  namespaceName: 'application',
  tokenCheckInterval: 300000,
  mapKey: 'edcf36a7d9e08f671f589877ff83f130',
  securityJsCode: '560d69e779cf32dd0fc3711cf9b70c65',
  // 配置方式2：直接替换下面的配置
  weatherApiKey: import.meta.env.VITE_WEATHER_API_KEY || '1055d40a90e2458caf8dd3e1dc26759b',
  weatherApiHost: import.meta.env.VITE_WEATHER_API_HOST || 'jk7h2qe343.re.qweatherapi.com',
  weatherLocation: '101010100', // 北京的位置代码，可根据需要修改
  weatherUpdateInterval: 300000, // 天气更新间隔（5分钟
};

export default config;
