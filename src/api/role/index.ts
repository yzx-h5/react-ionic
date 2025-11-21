import service from '@/utils/axios';


export const queryRoles = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/roles/query', data);
    return result;
  } catch (error) {
    console.error('query roles:', error);
    throw error;
  }
};


export const createRole = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/roles/create', data);
    return result;
  } catch (error) {
    console.error('create role:', error);
    throw error;
  }
};


export const updateRole = async (data: any): Promise<any> => {
  try {
    const result = await service.put('/roles/update', data);
    return result;
  } catch (error) {
    console.error('update role:', error);
    throw error;
  }
};


export const assignRolePermissions = async (data: any): Promise<any> => {
  try {
    const result = await service.put('/user-roles/role-permissions', data);
    return result;
  } catch (error) {
    console.error('assign role permissions:', error);
    throw error;
  }
};


export const deleteRole = async (data: any): Promise<any> => {
  try {
    const result = await service.delete('/roles/delete', { data });
    return result;
  } catch (error) {
    console.error('delete role:', error);
    throw error;
  }
};


export const batchDeleteRoles = async (data: any): Promise<any> => {
  try {
    const result = await service.delete('/roles/batch-delete', { data });
    return result;
  } catch (error) {
    console.error('batch delete roles:', error);
    throw error;
  }
};


export const getRoleById = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/roles/getById', data);
    return result;
  } catch (error) {
    console.error('get role by id:', error);
    throw error;
  }
};


export const getAllActiveRoles = async (): Promise<any> => {
  try {
    const result = await service.get('/roles/active');
    return result;
  } catch (error) {
    console.error('get all active roles:', error);
    throw error;
  }
};

export const queryPermissionsPaged = async (data: any): Promise<any> => {
  try {
    const result = await service.post('/permissions/query', data);
    return result;
  } catch (error) {
    console.error('query permissions paged:', error);
    throw error;
  }
};


export const getPermissionsAndRouteTree = async (data: { id: string }): Promise<any> => {
  try {
    const result = await service.post('/roles/getPermissionsAndRouteTree', data);
    return result;
  } catch (error) {
    console.error('get permissions and route tree:', error);
    throw error;
  }
};


export const allPermissionsAndRouteTree = async (): Promise<any> => {
  try {
    const result = await service.get('/roles/allPermissionsAndRouteTree');
    return result;
  } catch (error) {
    console.error('get all permissions and route tree:', error);
    throw error;
  }
}; 
