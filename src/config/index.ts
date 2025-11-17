const config = {
  aiURL: 'https://ai.gitee.com/v1/chat/completions',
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
  weatherApiKey: import.meta.env.VITE_WEATHER_API_KEY || '1055d40a90e2458caf8dd3e1dc26759b',
  weatherApiHost: import.meta.env.VITE_WEATHER_API_HOST || 'jk7h2qe343.re.qweatherapi.com',
  weatherLocation: '101010100',
  weatherUpdateInterval: 300000,
  weatherCacheKey: 'weather_location_cache',
  weatherCacheExpiry: 24 * 60 * 60 * 1000, // 24小时
  // 通过 Nginx 反向代理，开发和生产环境都使用相对路径
  pdfExtractURL: '/pdf-api/uploadPdf',
  // Three.js 相关配置
  dracoDecoderPath: 'https://www.gstatic.com/draco/versioned/decoders/1.5.6/',
  threeModelUrl: 'https://threejs.org/examples/models/gltf/LittlestTokyo.glb',
};

export default config;
