import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './theme/index.scss'
import 'highlight.js/styles/github-dark.css'
import 'quill/dist/quill.snow.css'
import { performanceMonitor } from './utils/performance'
import './i18n/config' // 初始化i18n

// 开始性能监控
performanceMonitor.startTimer('app_initialization');

if (typeof window !== 'undefined') {
  const originalConsoleError = window.console.error;
  window.console.error = (...args) => {
    const message = args[0];
    if (typeof message === 'string' && 
        (message.includes('defaultProps') || 
         message.includes('CacheSwitch') || 
         message.includes('findDOMNode'))) {
      return;
    }
    originalConsoleError.apply(window.console, args);
  };
  
  // 监控图标加载性能
  performanceMonitor.monitorIconLoading();
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// 应用初始化完成
performanceMonitor.endTimer('app_initialization');