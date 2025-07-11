import service from '@/utils/axios';

// 分页查询菜单项
export const queryMenuItems = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/menu-items/query', data);
    return result;
  } catch (error) {
    console.error('query menu items:', error);
    throw error;
  }
};

// 创建菜单项
export const createMenuItem = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/menu-items/create', data);
    return result;
  } catch (error) {
    console.error('create menu item:', error);
    throw error;
  }
};

// 更新菜单项
export const updateMenuItem = async (data: any): Promise<any> => {
  try {
    const result = await service.put('/menu-items/update', data);
    return result;
  } catch (error) {
    console.error('update menu item:', error);
    throw error;
  }
};

// 删除菜单项
export const deleteMenuItem = async (data: any): Promise<any> => {
  try {
    const result = await service.delete('/menu-items/delete', { data });
    return result;
  } catch (error) {
    console.error('delete menu item:', error);
    throw error;
  }
};

// 批量删除菜单项
export const batchDeleteMenuItems = async (data: any): Promise<any> => {
  try {
    const result = await service.delete('/menu-items/batchDelete', { data });
    return result;
  } catch (error) {
    console.error('batch delete menu items:', error);
    throw error;
  }
};

// 根据ID查询菜单项
export const getMenuItemById = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/menu-items/getById', data);
    return result;
  } catch (error) {
    console.error('get menu item by id:', error);
    throw error;
  }
};

// 获取所有菜单项
export const findAllMenuItems = async (): Promise<any> => {
  try {
    const result = await service.get('/menu-items/findAll');
    return result;
  } catch (error) {
    console.error('find all menu items:', error);
    throw error;
  }
};

// 获取菜单树结构
export const getMenuTree = async (): Promise<any> => {
  try {
    const result = await service.get('/menu-items/tree');
    return result;
  } catch (error) {
    console.error('get menu tree:', error);
    throw error;
  }
};

// 更新菜单项排序
export const updateMenuOrder = async (data: { id: string; order: number }): Promise<any> => {
  try {
    const result = await service.put('/menu-items/updateOrder', data);
    return result;
  } catch (error) {
    console.error('update menu order:', error);
    throw error;
  }
};

// 切换菜单项激活状态
export const toggleMenuActive = async (data: { id: string }): Promise<any> => {
  try {
    const result = await service.put('/menu-items/toggleActive', data);
    return result;
  } catch (error) {
    console.error('toggle menu active:', error);
    throw error;
  }
};

// 获取菜单项统计信息
export const getMenuStats = async (): Promise<any> => {
  try {
    const result = await service.get('/menu-items/stats');
    return result;
  } catch (error) {
    console.error('get menu stats:', error);
    throw error;
  }
};

// 批量创建默认菜单项
export const seedDefaultMenuItems = async (): Promise<any> => {
  try {
    const result = await service.post('/menu-items/seed/default');
    return result;
  } catch (error) {
    console.error('seed default menu items:', error);
    throw error;
  }
}; 