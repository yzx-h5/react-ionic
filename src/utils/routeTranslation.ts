import { TFunction } from 'i18next';

export const ROUTE_TRANSLATION_MAP: { [key: string]: string } = {
  'stats': 'routes.stats',
  'product-list': 'routes.productList',
  'my-product-list': 'routes.myProductList',
  'collect-product-list': 'routes.collectProductList',
  'product-create': 'routes.productCreate',
  'product-audit': 'routes.productAudit',
  'ai-detail': 'routes.aiDetail',
  'pdf-detail': 'routes.pdfDetail',
  'map-detail': 'routes.mapDetail',
  'three-game': 'routes.threeGame',
  'api-access': 'routes.apiAccess',
  'api': 'routes.apiManagement',
  'file-management': 'routes.fileManagement',
  'role-management': 'routes.roleManagement',
  'menu-management': 'routes.routeManagement',
};

export const translateRouteTitle = (
  route: any,
  t: TFunction,
  language: string
): string => {
  if (language === 'en' && route.titleEn) {
    return route.titleEn;
  }
  if (language === 'zh' && route.titleZh) {
    return route.titleZh;
  }

  const pathKey = route.path?.split('/').filter(Boolean).pop();
  const translationKey = ROUTE_TRANSLATION_MAP[pathKey] ||
    ROUTE_TRANSLATION_MAP[route.id] ||
    ROUTE_TRANSLATION_MAP[route.title];

  if (translationKey && t(translationKey) !== translationKey) {
    return t(translationKey);
  }

  return route.title || route.name || '';
};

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

    if (route.children && route.children.length > 0) {
      translatedRoute.children = translateRoutes(route.children, t, language);
    }
    if (route.subItems && route.subItems.length > 0) {
      translatedRoute.subItems = translateRoutes(route.subItems, t, language);
    }

    return translatedRoute;
  });
};
