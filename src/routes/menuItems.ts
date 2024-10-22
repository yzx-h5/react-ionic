import { addOutline, appsOutline, shieldOutline, homeOutline, shuffleOutline, personOutline} from 'ionicons/icons';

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
        title: 'person',
        path: '/dashboard/my-product-list',
        icon: personOutline
      },
      {
        title: 'create',
        path: '/dashboard/product-create',
        icon: addOutline
      },
    ],
  },
  {
    title: 'auth',
    path: '/dashboard',
    icon: shieldOutline,
    subItems: [
      {
        title: 'api',
        path: '/dashboard/access',
        icon: shuffleOutline
      },
    ],
  },
];
