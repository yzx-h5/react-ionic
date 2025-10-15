// 用户路由结构类型
export interface UserRoute {
  id?: string;
  path: string;
  title: string;
  icon?: string;
  children?: UserRoute[];
}

// 权限钩子返回值类型
export interface PermissionHook {
  hasRoutePermission: (path: string) => boolean;
  getUserRoutes: () => UserRoute[];
  isAuthenticated: () => boolean;
}
