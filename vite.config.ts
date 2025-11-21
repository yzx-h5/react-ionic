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
      targets: ['defaults', 'not IE 11'], 
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  build: {
    
    rollupOptions: {
      output: {
        manualChunks: {
          
          vendor: ['react', 'react-dom'],
          
          ionic: ['@ionic/react', '@ionic/react-router'],
          
          icons: ['ionicons/icons'],
          
          router: ['react-router-dom', 'react-router'],
          
          utils: ['axios', 'lodash'],
          
          redux: ['redux', 'react-redux', '@reduxjs/toolkit'],
          
          charts: ['echarts', 'echarts-for-react'],
          
          three: ['three', '@react-three/fiber', '@react-three/drei'],
        },
        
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
    
    chunkSizeWarningLimit: 1000,
    
    sourcemap: false,
    
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, 
        drop_debugger: true,
      },
    },
    
    cssCodeSplit: true,
    
    assetsInlineLimit: 4096,
    
    emptyOutDir: true,
  },
  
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
      
      mainFields: ['module', 'main'],
    }
  },

  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler', 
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
          rootValue: 16, 
          unitPrecision: 5, 
          propList: ['*'], 
          selectorBlackList: [], 
          replace: true, 
          mediaQuery: false, 
          minPixelValue: 0 
        })
      ]
    },
  },
  server: {
    
    hmr: {
      overlay: false, 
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
