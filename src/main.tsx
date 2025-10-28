import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './theme/index.scss'
import 'highlight.js/styles/github-dark.css'
import 'quill/dist/quill.snow.css'
import { performanceMonitor } from './utils/performance'
import './i18n/config'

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
  
  performanceMonitor.monitorIconLoading();
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <App />
)

performanceMonitor.endTimer('app_initialization');