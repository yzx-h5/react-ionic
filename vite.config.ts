import autoprefixer from 'autoprefixer';
import { defineConfig } from 'vite';
import path from 'path';
import pxtorem from 'postcss-pxtorem';
import legacy from '@vitejs/plugin-legacy';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    legacy({
      targets: ['defaults', 'not IE 11'], // 减少支持的浏览器范围
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  build: {
    // 代码分割配置
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('node_modules/echarts/')) {
              if (id.includes('/charts/')) {
                return 'echarts-charts';
              }
              if (id.includes('/components/')) {
                return 'echarts-components';
              }
              if (id.includes('/renderers/')) {
                return 'echarts-renderers';
              }
              return 'echarts-core';
            }

            if (id.includes('echarts-for-react')) {
              return 'echarts-react';
            }

            if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
              return 'vendor-react';
            }

            if (id.includes('node_modules/react-router')) {
              return 'vendor-router';
            }

            if (id.includes('node_modules/@ionic/')) {
              return 'vendor-ionic';
            }

            if (id.includes('node_modules/ionicons/')) {
              return 'vendor-icons';
            }

            if (id.includes('node_modules/lodash')) {
              return 'vendor-lodash';
            }

            if (id.includes('node_modules/axios')) {
              return 'vendor-utils';
            }

            if (id.includes('node_modules/redux') || id.includes('node_modules/@reduxjs')) {
              return 'vendor-redux';
            }

            if (id.includes('node_modules/three') || id.includes('node_modules/@react-three/')) {
              return 'vendor-three';
            }

            if (id.includes('node_modules/zrender')) {
              return 'vendor-zrender';
            }

            if (id.includes('node_modules/highlight.js')) {
              return 'vendor-highlightjs';
            }

            if (id.includes('node_modules/exceljs')) {
              return 'vendor-exceljs';
            }

            if (id.includes('node_modules/moment')) {
              return 'vendor-moment';
            }

            if (id.includes('node_modules/crypto-js')) {
              return 'vendor-cryptojs';
            }

            if (id.includes('node_modules/filepond')) {
              return 'vendor-filepond';
            }

            if (id.includes('node_modules/quill')) {
              return 'vendor-quill';
            }

            if (id.includes('node_modules/@fullcalendar/')) {
              return 'vendor-fullcalendar';
            }

            if (id.includes('node_modules/i18next')) {
              return 'vendor-i18next';
            }

            if (id.includes('node_modules/lunar-javascript')) {
              return 'vendor-lunar';
            }
          }

          if (id.includes('src/pages/dashboard')) {
            return 'dashboard';
          }

          if (id.includes('src/pages/login')) {
            return 'login';
          }

          if (id.includes('src/components/weather')) {
            return 'weather';
          }

          return undefined;
        },
        // 优化文件命名
        chunkFileNames: 'js/[name]-[hash].js',
        entryFileNames: 'js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const extType = info[info.length - 1];
          if (/\.(png|jpe?g|gif|svg)$/.test(assetInfo.name)) {
            return `images/[name]-[hash].${extType}`;
          }
          if (/\.(woff2?|ttf|otf)$/.test(assetInfo.name)) {
            return `fonts/[name]-[hash].${extType}`;
          }
          if (/\.css$/.test(assetInfo.name)) {
            return `css/[name]-[hash].${extType}`;
          }
          return `assets/[name]-[hash].${extType}`;
        },
      },
    },
    // 提高chunk大小警告阈值
    chunkSizeWarningLimit: 1000,
    // 启用source map（开发环境）
    sourcemap: false,
    // 压缩配置
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // 生产环境移除console
        drop_debugger: true,
      },
    },
    // 分离 CSS，便于首屏按需加载样式
    cssCodeSplit: true,
    // 启用资源内联
    assetsInlineLimit: 4096,
    // 构建时清除输出目录
    emptyOutDir: true,
  },
  // 依赖优化
  optimizeDeps: {
    include: [
      'react', 
      'react-dom', 
      '@ionic/react',
      '@ionic/react-router',
      'react-router-dom',
      'react-router',
      'ionicons/icons',
      'react-redux',
      'redux',
      '@react-three/fiber',
      '@react-three/drei',
      'three',
      'use-sync-external-store/shim/with-selector'
    ],
    exclude: [
      '@ionic/pwa-elements'
    ],
    esbuildOptions: {
      // 确保 CommonJS 模块被正确转换
      mainFields: ['module', 'main'],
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
    // 开发服务器优化
    hmr: {
      overlay: false, // 禁用 HMR 错误覆盖
    },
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
      },
      '/pdf-api': {
        target: 'http://47.121.193.75:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/pdf-api/, ''),
        secure: false,
        ws: true,
        timeout: 30000,
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            // 移除所有可能导致CORS问题的headers
            proxyReq.removeHeader('origin');
            proxyReq.removeHeader('referer');
            proxyReq.removeHeader('sec-fetch-site');
            proxyReq.removeHeader('sec-fetch-mode');
            proxyReq.removeHeader('sec-fetch-dest');
          });
        }
      }
    },
  },
});
