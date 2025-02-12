import React from 'react';
import { IonBreadcrumb, IonBreadcrumbs } from '@ionic/react';
import { useLocation, Link } from 'react-router-dom';
import { menuItems } from '@/routes/menuItems';

const findTitleByPath = (path: string): string | undefined => {
  for (const item of menuItems) {
    if (item.path === path) {
      return item.title;
    }
    if (item.subItems) {
      const subItem = item.subItems.find(sub => sub.path === path);
      if (subItem) {
        return subItem.title;
      }
    }
  }
  return undefined;
};

const Breadcrumbs: React.FC<any> = ({ slot }) => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x: any) => x);

  return (
    <IonBreadcrumbs>
      { pathnames.map((_: any, index: number) => {
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;
        const title = findTitleByPath(to) || to;

        return (
          <IonBreadcrumb key={ to }>
            <Link to={ to }>{ title.charAt(0) + title.slice(1) }</Link>
          </IonBreadcrumb>
        );
      }) }
    </IonBreadcrumbs>
  );
};

export default Breadcrumbs;
