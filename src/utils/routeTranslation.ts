import { TFunction } from 'i18next';

/**
 * 路由标题翻译映射表
 * 用于将路由path或标识符映射到i18n翻译键
 */
export const ROUTE_TRANSLATION_MAP: { [key: string]: string } = {
  // Dashboard相关
  'stats': 'routes.stats',
  'product-list': 'routes.productList',
  'my-product-list': 'routes.myProductList',
  'collect-product-list': 'routes.collectProductList',
  'product-create': 'routes.productCreate',
  'product-audit': 'routes.productAudit',
  
  // 详情页
  'ai-detail': 'routes.aiDetail',
  'pdf-detail': 'routes.pdfDetail',
  'map-detail': 'routes.mapDetail',
  'three-game': 'routes.threeGame',
  
  // 管理页面
  'api-access': 'routes.apiAccess',
  'api': 'routes.apiManagement',
  'file-management': 'routes.fileManagement',
  'role-management': 'routes.roleManagement',
  'menu-management': 'routes.routeManagement',
  
  // 可以继续添加更多映射...
};

/**
 * 路由标题国际化函数
 * 支持三种翻译方式（按优先级）：
 * 1. 数据库中的多语言字段（titleEn/titleZh）
 * 2. 翻译映射表（ROUTE_TRANSLATION_MAP）
 * 3. 回退到原始title
 * 
 * @param route - 路由对象，可能包含 title, titleEn, titleZh, path, id 等字段
 * @param t - i18next的翻译函数
 * @param language - 当前语言（'zh' 或 'en'）
 * @returns 翻译后的标题
 */
export const translateRouteTitle = (
  route: any,
  t: TFunction,
  language: string
): string => {
  // 方式1：优先使用数据库中的多语言字段
  if (language === 'en' && route.titleEn) {
    return route.titleEn;
  }
  if (language === 'zh' && route.titleZh) {
    return route.titleZh;
  }
  
  // 方式2：尝试使用翻译映射表（基于path或id）
  // 提取路径最后一段作为标识符
  const pathKey = route.path?.split('/').filter(Boolean).pop();
  const translationKey = ROUTE_TRANSLATION_MAP[pathKey] || 
                         ROUTE_TRANSLATION_MAP[route.id] ||
                         ROUTE_TRANSLATION_MAP[route.title];
  
  if (translationKey && t(translationKey) !== translationKey) {
    // 如果翻译键存在且有对应翻译
    return t(translationKey);
  }
  
  // 方式3：回退到原始title
  return route.title || route.name || '';
};

/**
 * 批量翻译路由列表（递归处理子路由）
 * @param routes - 路由数组
 * @param t - i18next的翻译函数
 * @param language - 当前语言
 * @returns 翻译后的路由数组
 */
export const translateRoutes = (
  routes: any[],
  t: TFunction,
  language: string
): any[] => {
  if (!Array.isArray(routes)) return [];
  
  return routes.map(route => {
    const translatedRoute = {
      ...route,
      translatedTitle: translateRouteTitle(route, t, language)
    };
    
    // 递归处理子路由
    if (route.children && route.children.length > 0) {
      translatedRoute.children = translateRoutes(route.children, t, language);
    }
    if (route.subItems && route.subItems.length > 0) {
      translatedRoute.subItems = translateRoutes(route.subItems, t, language);
    }
    
    return translatedRoute;
  });
};
