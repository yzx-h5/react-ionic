// 性能监控工具
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: Map<string, number> = new Map();

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  // 开始计时
  startTimer(name: string): void {
    this.metrics.set(`${name}_start`, performance.now());
  }

  // 结束计时
  endTimer(name: string): number {
    const startTime = this.metrics.get(`${name}_start`);
    if (startTime) {
      const duration = performance.now() - startTime;
      this.metrics.set(`${name}_duration`, duration);
      console.log(`⏱️ ${name}: ${duration.toFixed(2)}ms`);
      return duration;
    }
    return 0;
  }

  // 获取加载时间
  getLoadTime(): number {
    return performance.timing.loadEventEnd - performance.timing.navigationStart;
  }

  // 获取 DOM 内容加载时间
  getDOMContentLoadTime(): number {
    return performance.timing.domContentLoadedEventEnd - performance.timing.navigationStart;
  }

  // 分析资源加载性能
  analyzeResourcePerformance(): void {
    const resources = performance.getEntriesByType('resource');
    const iconResources = resources.filter(resource => 
      resource.name.includes('ionicons') || 
      resource.name.includes('deps')
    );

    console.group('📊 图标资源加载分析');
    iconResources.forEach(resource => {
      console.log(`${resource.name}: ${resource.duration.toFixed(2)}ms`);
    });
    console.groupEnd();
  }

  // 监控图标加载
  monitorIconLoading(): void {
    this.startTimer('icon_loading');
    
    // 监听图标加载完成
    const checkIconsLoaded = () => {
      const iconElements = document.querySelectorAll('ion-icon');
      if (iconElements.length > 0) {
        this.endTimer('icon_loading');
        this.analyzeResourcePerformance();
      } else {
        setTimeout(checkIconsLoaded, 100);
      }
    };
    
    checkIconsLoaded();
  }
}

// 导出单例
export const performanceMonitor = PerformanceMonitor.getInstance();
