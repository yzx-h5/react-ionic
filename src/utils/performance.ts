export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: Map<string, number> = new Map();

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  startTimer(name: string): void {
    this.metrics.set(`${name}_start`, performance.now());
  }

  endTimer(name: string): number {
    const startTime = this.metrics.get(`${name}_start`);
    if (startTime) {
      const duration = performance.now() - startTime;
      this.metrics.set(`${name}_duration`, duration);
      return duration;
    }
    return 0;
  }

  getLoadTime(): number {
    return performance.timing.loadEventEnd - performance.timing.navigationStart;
  }

  getDOMContentLoadTime(): number {
    return performance.timing.domContentLoadedEventEnd - performance.timing.navigationStart;
  }

  analyzeResourcePerformance(): void {
    const resources = performance.getEntriesByType('resource');
    const iconResources = resources.filter(resource => 
      resource.name.includes('ionicons') || 
      resource.name.includes('deps')
    );
  }

  monitorIconLoading(): void {
    this.startTimer('icon_loading');
    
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

export const performanceMonitor = PerformanceMonitor.getInstance();
