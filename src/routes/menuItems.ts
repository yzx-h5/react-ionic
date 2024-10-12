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
        title: '创建内容(施工中)',
        path: '/dashboard/new',
      },
    ],
  },
];
