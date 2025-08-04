import React, { useState, useEffect } from 'react';
import { IonInputOtp } from '@ionic/react';
import { VerificationCodeInputProps } from '@/types/VerificationModal';
import './index.scss';

const VerificationCodeInput: React.FC<VerificationCodeInputProps> = ({
  value,
  onChange,
  numInputs = 6,
  placeholder = '',
  hasErrored = false,
  isDisabled = false,
  onResendCode,
  resendCooldown = 60,
}) => {
  const [countdown, setCountdown] = useState(0);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleResendCode = async () => {
    if (!onResendCode || countdown > 0 || isResending) return;
    
    try {
      setIsResending(true);
      await onResendCode();
      setCountdown(resendCooldown);
    } catch (error) {
      console.error('重发验证码失败:', error);
    } finally {
      setIsResending(false);
    }
  };

  const getResendText = () => {
    if (isResending) return '发送中...';
    if (countdown > 0) return `重新发送 (${countdown}s)`;
    return '重新发送验证码';
  };

  return (
    <div className='verification-code-input'>
      <IonInputOtp
        class='custom-input-otp'
        value={value}
        onIonInput={(e: any) => onChange(e.detail.value)}
        length={numInputs}
        disabled={isDisabled}
        className={hasErrored ? 'has-error' : ''}
      >
        {!isDisabled && onResendCode && (
          <div className="resend-section">
            没有收到验证码？ 
            <a 
              href="#" 
              onClick={(e) => {
                e.preventDefault();
                handleResendCode();
              }}
              className={`resend-link ${countdown > 0 || isResending ? 'disabled' : ''}`}
            >
              {getResendText()}
            </a>
          </div>
        )}
      </IonInputOtp>
    </div>
  );
};

export default VerificationCodeInput; 