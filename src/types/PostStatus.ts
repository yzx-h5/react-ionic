
export enum PostStatusEnum {
  DRAFT = 'DRAFT',           
  UNDER_REVIEW = 'UNDER_REVIEW',  
  APPROVED = 'APPROVED',     
  REJECTED = 'REJECTED'      
}


export interface PostStatusProps {
  status?: PostStatusEnum | string; 
  isPublic?: boolean; 
  pid?: string; 
}


export interface StatusConfig {
  text: string;
  color: 'success' | 'warning' | 'danger' | 'medium';
  icon: string;
}


export const AUDIT_OPTIONS = [
  { value: PostStatusEnum.APPROVED, label: '通过' },
  { value: PostStatusEnum.REJECTED, label: '拒绝' }
]; 