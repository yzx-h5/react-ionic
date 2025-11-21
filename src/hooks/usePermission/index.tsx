import { useSelector } from 'react-redux';
import { useMemo } from 'react';
import { UserRoute, PermissionHook } from '../../types/Permission';


export const usePermission = (): PermissionHook => {
  const token = useSelector((state: any) => state.token);
  const routes = useSelector((state: any) => state.routes);
  const userInfo = useSelector((state: any) => state.userInfo);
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
    hasRoutePermission: (path: string): boolean => {
      if (!token) {
        return false;
      }
      if (path === '/' || path === '/login') {
        return true;
      }
      if (userInfo?.role === 'admin' && path === '/dashboard/stats') {
        return true;
      }
      if (!routes || routes.length === 0) {
        console.warn('⚠️ 路由数据未加载完成，暂时允许访问:', path);
        return true;
      }
      const validPaths = getAllValidPaths(routes);
      const hasPermission = validPaths.includes(path);

      if (!hasPermission) {
        console.warn('🚫 权限不足:', { path, validPaths });
      }

      return hasPermission;
    },

    
    getUserRoutes: (): UserRoute[] => {
      return routes || [];
    },

    
    isAuthenticated: (): boolean => {
      return !!token;
    }
  }), [token, routes, userInfo]);

  return permissionMethods;
};

export default usePermission; 