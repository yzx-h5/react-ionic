import { sparklesOutline, appsOutline, shieldOutline, homeOutline, heartOutline, shuffleOutline, syncOutline, personOutline} from 'ionicons/icons';
export interface MenuItem {
  title: string;
  path?: string;
  icon?: string;
  subItems?: MenuItem[];
}

export const menuItems: MenuItem[] = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: appsOutline,
    subItems: [
      {
        title: 'Home',
        path: '/dashboard/product-list',
        icon: homeOutline
      },
      {
        title: 'Person',
        path: '/dashboard/my-product-list',
        icon: personOutline
      },
      {
        title: 'Collect',
        path: '/dashboard/collect-product-list',
        icon: heartOutline
      },
      {
        title: 'Chat',
        path: '/dashboard/ai-detail',
        icon: sparklesOutline
      },
      {
        title: 'Pdf',
        path: '/dashboard/pdf-detail',
        icon: syncOutline
      }
    ],
  },
  {
    title: 'Auth',
    path: '/dashboard',
    icon: shieldOutline,
    subItems: [
      {
        title: 'Api',
        path: '/dashboard/access',
        icon: shuffleOutline
      },
    ],
  },
];
