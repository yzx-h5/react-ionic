import { addOutline, appsOutline, homeOutline} from 'ionicons/icons';
export interface MenuItem {
  title: string;
  path?: string;
  icon?: string;
  subItems?: MenuItem[];
}

export const menuItems: MenuItem[] = [

  {
    title: 'dashboard',
    path: '/dashboard',
    icon: appsOutline,
    subItems: [
      {
        title: 'home',
        path: '/dashboard/product-list',
        icon: homeOutline
      },
      {
        title: 'create',
        path: '/dashboard/product-create',
        icon: addOutline
      },
    ],
  },
];
