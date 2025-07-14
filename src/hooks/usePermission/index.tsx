import { useSelector } from 'react-redux';
import { useMemo } from 'react';

interface UserRoute {
  path: string;
  title: string;
  icon?: string;
  children?: UserRoute[];
}

interface PermissionHook {
  hasRoutePermission: (path: string) => boolean;
  getUserRoutes: () => UserRoute[];
  isAuthenticated: () => boolean;
}

/**
 * 权限管理钩子
 * 用于检查用户是否有访问特定路由的权限
 */
export const usePermission = (): PermissionHook => {
  const token = useSelector((state: any) => state.token);
  const routes = useSelector((state: any) => state.routes);
  const userInfo = useSelector((state: any) => state.userInfo);

  // 获取所有有效的路径（包括子路由）
  const getAllValidPaths = (routeList: UserRoute[]): string[] => {
    const paths: string[] = [];

    const extractPaths = (routes: UserRoute[]) => {
      for (const route of routes) {
        if (route.path) {
          paths.push(route.path);
        }
        if (route.children && route.children.length > 0) {
          extractPaths(route.children);
        }
      }
    };

    extractPaths(routeList);
    return paths;
  };

  const permissionMethods = useMemo(() => ({
    /**
     * 检查用户是否有访问指定路由的权限
     * @param path 路由路径
     * @returns 是否有权限
     */
    hasRoutePermission: (path: string): boolean => {
      if (!token) {
        return false;
      }

      if (!routes || routes.length === 0) {
        return false;
      }

      // 根路径和登录页面无需权限检查
      if (path === '/' || path === '/login') {
        return true;
      }

      // 管理员可以绕过 /dashboard/stats 路由检查
      if (userInfo?.role === 'admin' && path === '/dashboard/stats') {
        return true;
      }

      // 获取所有有效路径
      const validPaths = getAllValidPaths(routes);

      // 检查是否有精确匹配的权限
      const hasPermission = validPaths.includes(path);

      if (!hasPermission) {
        console.warn('🚫 权限不足:', { path, validPaths });
      }

      return hasPermission;
    },

    /**
     * 获取用户的所有路由权限
     * @returns 用户路由列表
     */
    getUserRoutes: (): UserRoute[] => {
      return routes || [];
    },

    /**
     * 检查用户是否已认证
     * @returns 是否已认证
     */
    isAuthenticated: (): boolean => {
      return !!token;
    }
  }), [token, routes, userInfo]);

  return permissionMethods;
};

export default usePermission; 