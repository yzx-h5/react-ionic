// 图标预加载脚本
(function() {
  'use strict';
  
  // 预加载关键图标
  const criticalIcons = [
    'chevronBack',
    'chevronForward', 
    'menuOutline',
    'addOutline',
    'refreshOutline',
    'closeOutline'
  ];
  
  // 创建预加载链接
  function preloadIcons() {
    // 预加载 ionicons CSS
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = 'https://unpkg.com/ionicons@7.0.0/dist/ionicons/ionicons.css';
    link.as = 'style';
    document.head.appendChild(link);
    
    // 预加载 ionicons JS
    const script = document.createElement('link');
    script.rel = 'preload';
    script.href = 'https://unpkg.com/ionicons@7.0.0/dist/ionicons/ionicons.esm.js';
    script.as = 'script';
    script.crossOrigin = 'anonymous';
    document.head.appendChild(script);
  }
  
  // 在 DOM 加载完成后执行
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', preloadIcons);
  } else {
    preloadIcons();
  }
})();
