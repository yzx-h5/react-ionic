import service from '@/utils/axios';


export const queryMenuItems = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/menu-items/query', data);
    return result;
  } catch (error) {
    console.error('query menu items:', error);
    throw error;
  }
};


export const createMenuItem = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/menu-items/create', data);
    return result;
  } catch (error) {
    console.error('create menu item:', error);
    throw error;
  }
};


export const updateMenuItem = async (data: any): Promise<any> => {
  try {
    const result = await service.put('/menu-items/update', data);
    return result;
  } catch (error) {
    console.error('update menu item:', error);
    throw error;
  }
};


export const deleteMenuItem = async (data: any): Promise<any> => {
  try {
    const result = await service.delete('/menu-items/delete', { data });
    return result;
  } catch (error) {
    console.error('delete menu item:', error);
    throw error;
  }
};


export const batchDeleteMenuItems = async (data: any): Promise<any> => {
  try {
    const result = await service.delete('/menu-items/batchDelete', { data });
    return result;
  } catch (error) {
    console.error('batch delete menu items:', error);
    throw error;
  }
};


export const getMenuTree = async (): Promise<any> => {
  try {
    const result = await service.get('/menu-items/tree');
    return result;
  } catch (error) {
    console.error('get menu tree:', error);
    throw error;
  }
};

