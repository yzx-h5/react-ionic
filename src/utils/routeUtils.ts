import { UserRoute } from '@/types/Permission';
import { RouteTreeNode } from '@/types/RouteTree';

export const findRouteByTitle = (routes: UserRoute[], title: string): string | null => {
  for (const route of routes) {
    if (route.title === title) {
      return route.path;
    }
    
    if (route.children && route.children.length > 0) {
      const foundPath = findRouteByTitle(route.children, title);
      if (foundPath) {
        return foundPath;
      }
    }
  }
  return null;
};

export const findRouteById = (routes: UserRoute[], menuId: string): string | null => {
  for (const route of routes) {
    if ((route as RouteTreeNode).id === menuId) {
      return route.path;
    }
    
    if (route.children && route.children.length > 0) {
      const foundPath = findRouteById(route.children, menuId);
      if (foundPath) {
        return foundPath;
      }
    }
  }
  return null;
};

export const getCardRoute = (routes: UserRoute[], cardType: string): string | null => {
  const menuIdMap: { [key: string]: string } = {
    'users': 'menu_auth_user',
    'api': 'menu_auth_api',
    'routes': 'menu_auth_menu',
    'products': 'menu_dashboard_public'
  };
  
  const menuId = menuIdMap[cardType];
  if (!menuId) {
    return null;
  }
  
  return findRouteById(routes, menuId);
};

export const getFirstAccessibleRoute = (routes: UserRoute[]): string | null => {
  if (!routes || routes.length === 0) {
    return null;
  }
  const firstRoute = routes[0];
  if (firstRoute.children && firstRoute.children.length > 0) {
    const firstChild = firstRoute.children[0];
    if (firstChild.path) {
      return firstChild.path;
    }
  }
  if (firstRoute.path) {
    return firstRoute.path;
  }
  for (let i = 1; i < routes.length; i++) {
    const route = routes[i];
    if (route.children && route.children.length > 0) {
      const firstChild = route.children[0];
      if (firstChild.path) {
        return firstChild.path;
      }
    }
    if (route.path) {
      return route.path;
    }
  }

  return null;
};
