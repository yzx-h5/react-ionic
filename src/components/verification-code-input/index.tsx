import React from 'react';
import OtpInput from 'react-otp-input';
import './index.scss';

interface VerificationCodeInputProps {
  value: string;
  onChange: (value: string) => void;
  numInputs?: number;
  placeholder?: string;
  hasErrored?: boolean;
  isDisabled?: boolean;
}

const VerificationCodeInput: React.FC<VerificationCodeInputProps> = ({
  value,
  onChange,
  numInputs = 6,
  placeholder = '',
  hasErrored = false,
  isDisabled = false,
}) => {
  const inputStyle = {
    width: '40px',
    height: '40px',
    margin: '0 6px',
    fontSize: '18px',
    borderRadius: '8px',
    border: hasErrored ? '2px solid #eb445a' : '2px solid #e0e0e0',
    textAlign: 'center' as const,
    outline: 'none',
    backgroundColor: isDisabled ? '#f5f5f5' : (hasErrored ? '#fef7f7' : '#ffffff'),
    transition: 'all 0.2s ease',
    color: isDisabled ? '#999999' : '#333333',
    fontWeight: '500',
    cursor: isDisabled ? 'not-allowed' : 'text',
  };

  const containerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '4px',
  };

  return (
    <div className="verification-code-input">
      <OtpInput
        value={value}
        onChange={onChange}
        numInputs={numInputs}
        renderInput={(props) => (
          <input 
            {...props} 
            placeholder={placeholder}
            disabled={isDisabled}
            style={inputStyle}
          />
        )}
        containerStyle={containerStyle}
      />
    </div>
  );
};

export default VerificationCodeInput; 