import { lazy } from 'react';
const AiDetail = lazy(() => import('@/pages/dashboard/components/ai-detail'));
const ApiAccess = lazy(() => import('@/pages/dashboard/components/api-access'));
const ApiManagement = lazy(() => import('@/pages/dashboard/components/api-management'));
const ArticleList = lazy(() => import('@/pages/dashboard/components/article-list'));
const FileManagement = lazy(() => import('@/pages/dashboard/components/file-management'));
const CollectProductList = lazy(() => import('@/pages/dashboard/components/collect-product-list'));
const MyProductList = lazy(() => import('@/pages/dashboard/components/my-product-list'));
const MapDetail = lazy(() => import('@/pages/dashboard/components/map-detail'));
const ProductList = lazy(() => import('@/pages/dashboard/components/product-list'));
const ProductAudit = lazy(() => import('@/pages/dashboard/components/product-audit'));
const PdfDetail = lazy(() => import('@/pages/dashboard/components/pdf-detail'));
const DashboardStats = lazy(() => import('@/pages/dashboard/components/dashboard-stats'));
const RouteManagement = lazy(() => import('@/pages/dashboard/components/route-management'));
const RoleManagement = lazy(() => import('@/pages/dashboard/components/role-management'));
const ThreeGame = lazy(() => import('@/pages/dashboard/components/three-game'));
const LowCodeBuilder = lazy(() => import('@/pages/dashboard/low-code-builder'));
const EventRegistryConfig = lazy(() => import('@/pages/dashboard/components/event-registry-config'));
const ImageEditor = lazy(() => import('@/pages/dashboard/components/image-editor'));

export const componentMap: Record<string, React.LazyExoticComponent<React.FC<any>>> = {
  '/components/ai-detail': AiDetail,
  '/components/api-access': ApiAccess,
  '/components/api-management': ApiManagement,
  '/components/article-list': ArticleList,
  '/components/file-management': FileManagement,
  '/components/collect-product-list': CollectProductList,
  '/components/my-product-list': MyProductList,
  '/components/map-detail': MapDetail,
  '/components/product-list': ProductList,
  '/components/product-audit': ProductAudit,
  '/components/pdf-detail': PdfDetail,
  '/components/dashboard-stats': DashboardStats,
  '/components/route-management': RouteManagement,
  '/components/role-management': RoleManagement,
  '/components/three-game': ThreeGame,
  '/components/event-registry-config': EventRegistryConfig,
  '/components/image-editor': ImageEditor,
  '/low-code-builder': LowCodeBuilder,
};

export interface RouteConfig {
  id: string;
  title: string;
  path: string;
  componentPath: string;
  icon?: string;
  parentId?: string;
  level?: number;
  order?: number;
  children?: RouteConfig[];
  exact?: boolean;
  cache?: boolean;
}

export const flattenRoutes = (routes: RouteConfig[]): RouteConfig[] => {
  const result: RouteConfig[] = [];
  const whitelistPaths = [
    '/dashboard/product-create',
    '/dashboard/product-edit',
    '/dashboard/product-detail',
    '/dashboard/product-audit-detail',
    '/dashboard/role-permission-assign',
  ];
  
  const traverse = (items: RouteConfig[]) => {
    items.forEach((item) => {
      if (item.componentPath && 
          item.componentPath !== '/dashboard' && 
          !whitelistPaths.includes(item.path)) {
        result.push({
          ...item,
          cache: !item.path.includes(':'),
          exact: true,
        });
      }
      
      if (item.children && item.children.length > 0) {
        traverse(item.children);
      }
    });
  };
  
  traverse(routes);
  return result;
};

export const getComponentByPath = (componentPath: string) => {
  return componentMap[componentPath];
};

