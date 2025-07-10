import React from 'react';
import { IonBreadcrumb, IonBreadcrumbs } from '@ionic/react';
import { useLocation, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

const findTitleByPath = (path: string, routes: any[]): string | undefined => {
  for (const item of routes) {
    if (item.path === path) {
      return item.title;
    }
    if (item.children && item.children.length > 0) {
      const subItem = item.children.find((sub: any) => sub.path === path);
      if (subItem) {
        return subItem.title;
      }
    }
  }
  return undefined;
};

const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const routes = useSelector((state: any) => state.routes);
  
  const pathSegments = location.pathname.split('/').filter(segment => segment);
  const breadcrumbItems = [];

  let currentPath = '';
  for (const segment of pathSegments) {
    currentPath += `/${segment}`;
    const title = findTitleByPath(currentPath, routes);
    if (title) {
      breadcrumbItems.push({
        path: currentPath,
        title: title
      });
    }
  }

  if (breadcrumbItems.length === 0) {
    return null;
  }

  return (
    <IonBreadcrumbs>
      {breadcrumbItems.map((item, index) => (
        <IonBreadcrumb key={item.path}>
          {index === breadcrumbItems.length - 1 ? (
            item.title
          ) : (
            <Link to={item.path}>{item.title}</Link>
          )}
        </IonBreadcrumb>
      ))}
    </IonBreadcrumbs>
  );
};

export default Breadcrumbs;
