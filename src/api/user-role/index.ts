import service from '@/utils/axios';

// 为用户分配角色
export const assignUserRoles = async (data: { userId: string; roleIds: string[] }): Promise<any> => {
  try {
    const result = await service.post('/user-roles/assign', data);
    return result;
  } catch (error) {
    console.error('assign user roles:', error);
    throw error;
  }
};

// 移除用户的角色
export const removeUserRoles = async (data: { userId: string; roleIds: string[] }): Promise<any> => {
  try {
    const result = await service.post('/user-roles/remove', data);
    return result;
  } catch (error) {
    console.error('remove user roles:', error);
    throw error;
  }
};

// 获取用户的所有角色和权限
export const getUserRoles = async (data: { userId: string }): Promise<any> => {
  try {
    const result = await service.post('/user-roles/user-roles', data);
    return result;
  } catch (error) {
    console.error('get user roles:', error);
    throw error;
  }
};

// 获取角色下的所有用户
export const getRoleUsers = async (data: { roleId: string }): Promise<any> => {
  try {
    const result = await service.post('/user-roles/role-users', data);
    return result;
  } catch (error) {
    console.error('get role users:', error);
    throw error;
  }
};

// 为角色分配权限
export const assignRolePermissions = async (data: { roleId: string; permissionIds: string[] }): Promise<any> => {
  try {
    const result = await service.put('/user-roles/role-permissions', data);
    return result;
  } catch (error) {
    console.error('assign role permissions:', error);
    throw error;
  }
};

// 获取用户的有效权限
export const getUserPermissions = async (userId: string): Promise<any> => {
  try {
    const result = await service.get(`/user-roles/permissions/${userId}`);
    return result;
  } catch (error) {
    console.error('get user permissions:', error);
    throw error;
  }
};

// 获取所有可用权限列表
export const getAllPermissions = async (): Promise<any> => {
  try {
    const result = await service.get('/user-roles/all-permissions');
    return result;
  } catch (error) {
    console.error('get all permissions:', error);
    throw error;
  }
}; 