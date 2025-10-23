import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './theme/index.scss'
import 'highlight.js/styles/github-dark.css'
import 'quill/dist/quill.snow.css'
import { performanceMonitor } from './utils/performance'
import './i18n/config'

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
  // 临时禁用 StrictMode 以减少开发环境的重复渲染
  // <React.StrictMode>
    <App />
  // </React.StrictMode>,
)

performanceMonitor.endTimer('app_initialization');