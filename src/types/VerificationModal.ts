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
  submitButtonText?: string; 
  title?: string; 
  subTitle?: string; 
}

export interface VerificationCodeInputProps {
  value: string;
  onChange: (value: string) => void;
  numInputs?: number;
  placeholder?: string;
  hasErrored?: boolean;
  isDisabled?: boolean;
  onResendCode?: () => Promise<void> | void;
  resendCooldown?: number; 
}