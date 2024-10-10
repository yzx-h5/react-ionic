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
        title: 'test',
        path: '/dashboard/test',
      },
    ],
  },
];
