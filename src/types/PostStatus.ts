// 审核状态枚举
export enum PostStatusEnum {
  DRAFT = 'DRAFT',           // 草稿
  UNDER_REVIEW = 'UNDER_REVIEW',  // 待审核
  APPROVED = 'APPROVED',     // 审核通过
  REJECTED = 'REJECTED'      // 审核拒绝
}

// PostStatus 组件的 Props 类型
export interface PostStatusProps {
  status?: PostStatusEnum | string; // 审核状态
  isPublic?: boolean; // 是否公开：true(所有人可见), false(仅自己可见)
  pid?: string; // 数据ID，用于获取审核备注
}

// 状态配置类型
export interface StatusConfig {
  text: string;
  color: 'success' | 'warning' | 'danger' | 'medium';
  icon: string;
}

// 审核选项常量
export const AUDIT_OPTIONS = [
  { value: PostStatusEnum.APPROVED, label: '通过' },
  { value: PostStatusEnum.REJECTED, label: '拒绝' }
]; 