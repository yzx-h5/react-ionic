import React from 'react';

// 路由守卫组件的 Props 类型
export interface RouteGuardProps {
  children: React.ReactNode;
  requiredPath?: string; // 需要的路由权限，不传则使用当前路径
  fallbackPath?: string; // 无权限时的重定向路径
  showAlert?: boolean; // 是否显示权限不足的提示
  alertTitle?: string; // 提示标题
  alertMessage?: string; // 提示消息
}
