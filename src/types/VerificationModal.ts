export interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  sessionID: string;
  onSubmit: (data: any) => void;
  type: 'forget' | 'register' | 'login';
  code: string;
  onCodeChange: (value: string) => void;
  onResendCode?: () => Promise<void> | void;
  submitButtonText?: string; // 自定义提交按钮文本
  title?: string; // 自定义标题
  subTitle?: string; // 自定义副标题
}

export interface VerificationCodeInputProps {
  value: string;
  onChange: (value: string) => void;
  numInputs?: number;
  placeholder?: string;
  hasErrored?: boolean;
  isDisabled?: boolean;
  onResendCode?: () => Promise<void> | void;
  resendCooldown?: number; // 重发冷却时间（秒）
}