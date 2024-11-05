import { sparklesOutline, appsOutline, shieldOutline, homeOutline, heartOutline, shuffleOutline, syncOutline, personOutline} from 'ionicons/icons';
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
        title: 'collect',
        path: '/dashboard/collect-product-list',
        icon: heartOutline
      },
      {
        title: 'chat',
        path: '/dashboard/ai-detail',
        icon: sparklesOutline
      },
      {
        title: 'pdf',
        path: '/dashboard/pdf-detail',
        icon: syncOutline
      }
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
