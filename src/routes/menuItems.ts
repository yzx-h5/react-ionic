export interface MenuItem {
  title: string;
  path?: string;
  subItems?: MenuItem[];
}

export const menuItems: MenuItem[] = [

  {
    title: 'dashboard',
    path: '/dashboard',
    subItems: [
      {
        title: 'home',
        path: '/dashboard/product-list',
      },
      {
        title: 'create',
        path: '/dashboard/product-create',
      },
    ],
  },
];
