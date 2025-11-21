
(function() {
  'use strict';
  
  
  const criticalIcons = [
    'chevronBack',
    'chevronForward', 
    'menuOutline',
    'addOutline',
    'refreshOutline',
    'closeOutline'
  ];
  
  
  function preloadIcons() {
    
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = 'https://unpkg.com/ionicons@7.0.0/dist/ionicons/ionicons.css';
    link.as = 'style';
    document.head.appendChild(link);
    
    
    const script = document.createElement('link');
    script.rel = 'preload';
    script.href = 'https://unpkg.com/ionicons@7.0.0/dist/ionicons/ionicons.esm.js';
    script.as = 'script';
    script.crossOrigin = 'anonymous';
    document.head.appendChild(script);
  }
  
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', preloadIcons);
  } else {
    preloadIcons();
  }
})();
