import { UserRoute } from '@/types/Permission';

/**
 * 从路由数据中查找指定标题对应的路径
 * @param routes 路由数据数组
 * @param title 要查找的标题
 * @returns 找到的路径，如果没找到返回null
 */
export const findRouteByTitle = (routes: UserRoute[], title: string): string | null => {
  for (const route of routes) {
    // 检查当前路由的标题
    if (route.title === title) {
      return route.path;
    }
    
    // 如果有子路由，递归查找
    if (route.children && route.children.length > 0) {
      const foundPath = findRouteByTitle(route.children, title);
      if (foundPath) {
        return foundPath;
      }
    }
  }
  return null;
};

/**
 * 根据菜单 ID 查找路由路径
 * @param routes 路由数据数组
 * @param menuId 菜单 ID
 * @returns 找到的路径，如果没找到返回 null
 */
export const findRouteById = (routes: UserRoute[], menuId: string): string | null => {
  for (const route of routes) {
    // 检查当前路由的 ID
    if ((route as any).id === menuId) {
      return route.path;
    }
    
    // 如果有子路由，递归查找
    if (route.children && route.children.length > 0) {
      const foundPath = findRouteById(route.children, menuId);
      if (foundPath) {
        return foundPath;
      }
    }
  }
  return null;
};

/**
 * 获取统计卡片对应的路由路径
 * @param routes 路由数据数组
 * @param cardType 卡片类型 ('users' | 'api' | 'routes' | 'products')
 * @returns 对应的路由路径，如果用户没有权限则返回 null
 */
export const getCardRoute = (routes: UserRoute[], cardType: string): string | null => {
  // 根据卡片类型映射到对应的菜单 ID
  const menuIdMap: { [key: string]: string } = {
    'users': 'menu_auth_user',      // 用户管理
    'api': 'menu_auth_api',          // API 管理
    'routes': 'menu_auth_menu',      // 菜单管理
    'products': 'menu_dashboard_public' // 产品管理
  };
  
  const menuId = menuIdMap[cardType];
  if (!menuId) {
    return null;
  }
  
  return findRouteById(routes, menuId);
};

/**
 * 获取用户有权限访问的第一个路由路径
 * @param routes 路由数据数组
 * @returns 第一个有效的路由路径，如果没有则返回 null
 */
export const getFirstAccessibleRoute = (routes: UserRoute[]): string | null => {
  if (!routes || routes.length === 0) {
    return null;
  }

  // 优先查找第一个有子路由的父路由的第一个子路由
  for (const route of routes) {
    // 如果有子路由，优先返回第一个子路由
    if (route.children && route.children.length > 0) {
      const firstChild = route.children[0];
      if (firstChild.path) {
        return firstChild.path;
      }
    }
  }

  // 如果没有找到有子路由的父路由，则查找第一个有路径的父路由
  for (const route of routes) {
    if (route.path) {
      return route.path;
    }
  }

  return null;
};
