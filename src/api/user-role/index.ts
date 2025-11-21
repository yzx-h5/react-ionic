import service from '@/utils/axios';


export const assignUserRoles = async (data: { userId: string; roleIds: string[] }): Promise<any> => {
  try {
    const result = await service.post('/user-roles/assign', data);
    return result;
  } catch (error) {
    console.error('assign user roles:', error);
    throw error;
  }
};


export const removeUserRoles = async (data: { userId: string; roleIds: string[] }): Promise<any> => {
  try {
    const result = await service.post('/user-roles/remove', data);
    return result;
  } catch (error) {
    console.error('remove user roles:', error);
    throw error;
  }
};


export const getUserRoles = async (data: { userId: string }): Promise<any> => {
  try {
    const result = await service.post('/user-roles/user-roles', data);
    return result;
  } catch (error) {
    console.error('get user roles:', error);
    throw error;
  }
};


export const getRoleUsers = async (data: { roleId: string }): Promise<any> => {
  try {
    const result = await service.post('/user-roles/role-users', data);
    return result;
  } catch (error) {
    console.error('get role users:', error);
    throw error;
  }
};


export const assignRolePermissions = async (data: { roleId: string; permissionIds: string[] }): Promise<any> => {
  try {
    const result = await service.put('/user-roles/role-permissions', data);
    return result;
  } catch (error) {
    console.error('assign role permissions:', error);
    throw error;
  }
};


export const getUserPermissions = async (userId: string): Promise<any> => {
  try {
    const result = await service.get(`/user-roles/permissions/${userId}`);
    return result;
  } catch (error) {
    console.error('get user permissions:', error);
    throw error;
  }
};


export const getAllPermissions = async (): Promise<any> => {
  try {
    const result = await service.get('/user-roles/all-permissions');
    return result;
  } catch (error) {
    console.error('get all permissions:', error);
    throw error;
  }
}; 