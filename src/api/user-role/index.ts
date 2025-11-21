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


export const assignRolePermissions = async (data: { roleId: string; permissionIds: string[] }): Promise<any> => {
  try {
    const result = await service.put('/user-roles/role-permissions', data);
    return result;
  } catch (error) {
    console.error('assign role permissions:', error);
    throw error;
  }
};
