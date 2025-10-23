// 路由组件映射表
import { lazy } from 'react';

// 动态导入所有组件
const AiDetail = lazy(() => import('@/pages/dashboard/components/ai-detail'));
const ApiAccess = lazy(() => import('@/pages/dashboard/components/api-access'));
const ApiManagement = lazy(() => import('@/pages/dashboard/components/api-management'));
const FileManagement = lazy(() => import('@/pages/dashboard/components/file-management'));
const CollectProductList = lazy(() => import('@/pages/dashboard/components/collect-product-list'));
const MyProductList = lazy(() => import('@/pages/dashboard/components/my-product-list'));
const MapDetail = lazy(() => import('@/pages/dashboard/components/map-detail'));
const ProductDetail = lazy(() => import('@/pages/dashboard/components/product-detail'));
const ProductCreate = lazy(() => import('@/pages/dashboard/components/product-create'));
const ProductEdit = lazy(() => import('@/pages/dashboard/components/product-edit'));
const ProductList = lazy(() => import('@/pages/dashboard/components/product-list'));
const ProductAudit = lazy(() => import('@/pages/dashboard/components/product-audit'));
const ProductAuditDetail = lazy(() => import('@/pages/dashboard/components/product-audit-detail'));
const PdfDetail = lazy(() => import('@/pages/dashboard/components/pdf-detail'));
const DashboardStats = lazy(() => import('@/pages/dashboard/components/dashboard-stats'));
const RouteManagement = lazy(() => import('@/pages/dashboard/components/route-management'));
const RoleManagement = lazy(() => import('@/pages/dashboard/components/role-management'));
const ThreeGame = lazy(() => import('@/pages/dashboard/components/three-game'));
const LowCodeBuilder = lazy(() => import('@/pages/dashboard/low-code-builder'));

// 组件路径映射表
export const componentMap: Record<string, React.LazyExoticComponent<React.FC<any>>> = {
  '/components/ai-detail': AiDetail,
  '/components/api-access': ApiAccess,
  '/components/api-management': ApiManagement,
  '/components/file-management': FileManagement,
  '/components/collect-product-list': CollectProductList,
  '/components/my-product-list': MyProductList,
  '/components/map-detail': MapDetail,
  '/components/product-detail': ProductDetail,
  '/components/product-create': ProductCreate,
  '/components/product-edit': ProductEdit,
  '/components/product-list': ProductList,
  '/components/product-audit': ProductAudit,
  '/components/product-audit-detail': ProductAuditDetail,
  '/components/pdf-detail': PdfDetail,
  '/components/dashboard-stats': DashboardStats,
  '/components/route-management': RouteManagement,
  '/components/role-management': RoleManagement,
  '/components/three-game': ThreeGame,
  '/low-code-builder': LowCodeBuilder,
};

// 路由配置接口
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

/**
 * 扁平化路由树，提取所有路由配置
 * @param routes 路由树
 * @returns 扁平化的路由配置数组
 */
export const flattenRoutes = (routes: RouteConfig[]): RouteConfig[] => {
  const result: RouteConfig[] = [];
  
  // 白名单路由：这些路由已经在 Dashboard 中手动定义，不需要动态渲染
  const whitelistPaths = [
    '/dashboard/product-create',
    '/dashboard/product-edit',
    '/dashboard/product-detail',
    '/dashboard/product-audit-detail',
    '/dashboard/role-permission-assign',
  ];
  
  const traverse = (items: RouteConfig[]) => {
    items.forEach((item) => {
      // 只添加有具体组件路径的路由（排除纯父级菜单和白名单路由）
      if (item.componentPath && 
          item.componentPath !== '/dashboard' && 
          !whitelistPaths.includes(item.path)) {
        result.push({
          ...item,
          // 根据路径判断是否需要缓存（不带参数的路由才缓存）
          cache: !item.path.includes(':'),
          // 所有路由都需要精确匹配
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

/**
 * 根据组件路径获取组件
 * @param componentPath 组件路径
 * @returns React组件
 */
export const getComponentByPath = (componentPath: string) => {
  return componentMap[componentPath];
};

