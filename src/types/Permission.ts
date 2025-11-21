export interface UserRoute {
  id?: string;
  path: string;
  title: string;
  icon?: string;
  children?: UserRoute[];
}
export interface PermissionHook {
  hasRoutePermission: (path: string) => boolean;
  getUserRoutes: () => UserRoute[];
  isAuthenticated: () => boolean;
}
