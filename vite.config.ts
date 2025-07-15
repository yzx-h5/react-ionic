import autoprefixer from 'autoprefixer';
import { defineConfig } from 'vite';
import path from 'path';
import pxtorem from 'postcss-pxtorem';
import legacy from '@vitejs/plugin-legacy';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    legacy(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler', // 使用现代 Sass 编译器 API
        additionalData: `$silence-deprecations: (legacy-js-api);`,
        quietDeps: true,
      },
      sass: {
        api: 'modern-compiler',
        additionalData: `$silence-deprecations: (legacy-js-api)`,
        quietDeps: true,
      },
    },
    postcss: {
      plugins: [
        autoprefixer({ overrideBrowserslist: ['> 1%', 'last 2 versions'] }),
        pxtorem({
          rootValue: 16, // 根元素字体大小
          unitPrecision: 5, // 转换精度
          propList: ['*'], // 需要转换的属性
          selectorBlackList: [], // 不需要转换的选择器
          replace: true, // 替换旧值
          mediaQuery: false, // 媒体查询中的 px 是否需要转换
          minPixelValue: 0 // 小于或等于 0 的 px 不转换
        })
      ]
    },
  },
  server: {
    proxy: {
      '/apollo': {
        target: 'http://121.37.42.247:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/apollo/, ''),
        secure: false,
        ws: true,
        timeout: 5000,
      },
      '/configfiles': {
        target: 'http://121.37.42.247:8080',
        changeOrigin: true,
        secure: false,
        ws: true,
        timeout: 5000,
      },
      '/weather-api': {
        target: 'https://jk7h2qe343.re.qweatherapi.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/weather-api/, ''),
        secure: true,
        timeout: 10000,
      }
    },
  },
});
