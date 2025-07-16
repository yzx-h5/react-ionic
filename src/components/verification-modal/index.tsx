import React, { useState, useEffect } from 'react';
import { isEmpty } from 'lodash';
import {
  IonButton,
  IonButtons,
  IonModal,
  IonHeader,
  IonText,
  IonContent,
  IonFooter,
  IonTitle,
  IonToolbar,
  IonIcon
} from '@ionic/react';
import { close } from 'ionicons/icons';

import CustomInput from '@/components/custom-input';
import VerificationCodeInput from '@/components/verification-code-input';
import { encryptPassword } from '@/utils/common';
import { validatePassword } from '@/utils/validate';
import './index.scss';

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  sessionID: string;
  onSubmit: (data: any) => void;
  type: 'forget' | 'register';
  code: string;
  onCodeChange: (value: string) => void;
}

const VerificationModal: React.FC<VerificationModalProps> = ({
  isOpen,
  onClose,
  email,
  sessionID,
  onSubmit,
  type,
  code,
  onCodeChange
}) => {
  const [form, setForm] = useState({
    password: '',
    confirmPassword: ''
  });
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [isTouched, setTouched] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) {
      setForm({
        password: '',
        confirmPassword: ''
      });
      setWarnings([]);
      setTouched(false);
    }
  }, [isOpen]);

  const handleWarningData = (data: any) => {
    if (data.message) {
      setWarnings([data]);
      return;
    }
    if (!isEmpty(warnings.filter(item => item.id === data.id))) {
      setWarnings([]);
    }
  };

  const validateConfirmPassword = () => {
    if (!form.confirmPassword || !form.password || !isEmpty(warnings)) return '';
    if (form.confirmPassword !== form.password) {
      return 'Two passwords do not match';
    }
    return '';
  };

  const disabledTerm = () => {
    return code.length !== 6 || form.confirmPassword !== form.password || !isEmpty(warnings);
  };

  const handleSubmit = () => {
    setTouched(true);
    if (!isEmpty(warnings)) {
      return;
    }
    
    const params = {
      email,
      password: encryptPassword(form.password),
      code: code,
      sessionID
    };
    
    onSubmit(params);
  };

  const getTitle = () => {
    return type === 'forget' ? '重置密码' : '注册验证';
  };

  const getSubTitle = () => {
    return type === 'forget' ? '验证码已发送至邮箱' : '完成注册验证';
  };

  const getSubmitButtonText = () => {
    return type === 'forget' ? '重置密码' : '完成注册';
  };

  return (
    <IonModal
      className='verification-modal'
      isOpen={isOpen}
      onIonModalDidDismiss={onClose}
      backdropDismiss={false}
    >
      <IonHeader>
        <IonToolbar>
          <IonTitle>{getTitle()}</IonTitle>
          <IonButtons slot="end">
            <IonButton fill="clear" onClick={onClose}>
              <IonIcon icon={close} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      
      <IonContent className='ion-padding'>
        <div className="verification-content">
          <div className="email-info">
            <IonText>
              <p className="subtitle">{getSubTitle()}</p>
              <p className="email-text">
                <span>邮箱：</span>
                <span className="email-highlight">{email}</span>
              </p>
            </IonText>
          </div>

          <div className="verification-section">
            <div className="code-section">
              <span className="code-label">验证码：</span>
              <VerificationCodeInput
                value={code}
                onChange={onCodeChange}
                numInputs={6}
                placeholder=""
                hasErrored={false}
                isDisabled={false}
              />
            </div>

            <div className="password-section">
              <CustomInput
                className="normalcy-label"
                id="password"
                type="password"
                label="密码"
                labelPlacement="floating"
                onInputChange={validatePassword}
                form={form}
                value={form.password}
                setValue={setForm}
                setTouched={setTouched}
                handleWarningData={handleWarningData}
                isTouched={isTouched}
                requiredMessage="请输入密码"
                required
                clearInput
                isEye
              />
              
              <CustomInput
                className="normalcy-label"
                id="confirmPassword"
                type="password"
                label="确认密码"
                labelPlacement="floating"
                onInputChange={validatePassword}
                form={form}
                value={form.confirmPassword}
                setValue={setForm}
                setTouched={setTouched}
                handleWarningData={handleWarningData}
                isTouched={isTouched}
                requiredMessage="请再次输入密码"
                required
                clearInput
                isEye
              />
              
              {validateConfirmPassword() && (
                <span className="error-label">{validateConfirmPassword()}</span>
              )}
            </div>
          </div>
        </div>
      </IonContent>
      
      <IonFooter className="ion-padding">
        <div className="button-group">
          <IonButton 
            className="primary-btn" 
            expand="block"
            disabled={disabledTerm()} 
            onClick={handleSubmit}
          >
            {getSubmitButtonText()}
          </IonButton>
          
          <IonButton 
            className="secondary-btn" 
            fill="clear" 
            expand="block" 
            onClick={onClose}
          >
            取消
          </IonButton>
        </div>
      </IonFooter>
    </IonModal>
  );
};

export default VerificationModal; 