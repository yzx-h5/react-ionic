import React, { useState, useEffect } from 'react';
import { isEmpty } from 'lodash';
import {
  IonButton,
  IonModal,
  IonText,
  IonContent,
} from '@ionic/react';
import { useTranslation } from 'react-i18next';

import CustomInput from '@/components/custom-input';
import VerificationCodeInput from '@/components/verification-code-input';
import { encryptPassword } from '@/utils/common';
import { validatePassword } from '@/utils/validate';
import { VerificationModalProps } from '@/types/VerificationModal';
import './index.scss';

const VerificationModal: React.FC<VerificationModalProps> = ({
  isOpen,
  onClose,
  email,
  sessionID,
  onSubmit,
  type,
  code,
  onCodeChange,
  onResendCode,
  submitButtonText,
  title,
  subTitle
}) => {
  const { t } = useTranslation();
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
    if (type === 'login') return '';
    if (!form.confirmPassword || !form.password || !isEmpty(warnings)) return '';
    if (form.confirmPassword !== form.password) {
      return 'Two passwords do not match';
    }
    return '';
  };

  const disabledTerm = () => {
    if (type === 'login') {
      return code.length !== 6;
    }
    return code.length !== 6 || form.confirmPassword !== form.password || !isEmpty(warnings);
  };

  const handleSubmit = () => {
    setTouched(true);
    if (type !== 'login' && !isEmpty(warnings)) {
      return;
    }
    
    const params = type === 'login' 
      ? {
          email,
          code: Number(code),
          sessionID
        }
      : {
          email,
          password: encryptPassword(form.password),
          code: code,
          sessionID
        };
    
    onSubmit(params);
  };

  const getTitle = () => {
    if (title) return title;
    if (type === 'login') return t('login.emailCodeLogin');
    return type === 'forget' ? t('login.resetTitle') : t('login.registerTitle');
  };

  const getSubTitle = () => {
    if (subTitle) return subTitle;
    if (type === 'login') return t('login.codeHasSent');
    return type === 'forget' ? t('login.codeHasSent') : t('login.registerTitle');
  };

  const getSubmitButtonText = () => {
    if (submitButtonText) return submitButtonText;
    if (type === 'login') return t('login.signIn');
    return type === 'forget' ? t('login.resetTitle') : t('login.register');
  };

  return (
    <IonModal
      className={`verification-modal ${type === 'login' ? 'verification-modal-login' : ''}`}
      isOpen={isOpen}
      onIonModalDidDismiss={onClose}
      backdropDismiss={false}
    >
      <IonContent className='ion-padding'>
        <div className='verification-content'>
          <div className='email-info'>
            <IonText>
              <p className='subtitle'>{getSubTitle()}</p>
              <p className='email-text'>
                <span className='email-highlight'>{email}</span>
              </p>
            </IonText>
          </div>

          <div className='verification-section'>
            <div className='code-section'>
              <span className='code-label'>{t('login.verificationCode')}：</span>
              <VerificationCodeInput
                value={code}
                onChange={onCodeChange}
                numInputs={6}
                placeholder=''
                hasErrored={false}
                isDisabled={false}
                onResendCode={onResendCode}
                resendCooldown={60}
              />
            </div>

            {type !== 'login' && (
              <div className='password-section'>
                <CustomInput
                  className='normalcy-label'
                  id='password'
                  type='password'
                  label={t('user.password')}
                  labelPlacement='floating'
                  onInputChange={validatePassword}
                  form={form}
                  value={form.password}
                  setValue={setForm}
                  setTouched={setTouched}
                  handleWarningData={handleWarningData}
                  isTouched={isTouched}
                  requiredMessage={t('user.pleaseEnterPassword')}
                  required
                  clearInput
                  isEye
                />
                
                <CustomInput
                  className='normalcy-label'
                  id='confirmPassword'
                  type='password'
                  label={t('user.confirmPassword')}
                  labelPlacement='floating'
                  onInputChange={validatePassword}
                  form={form}
                  value={form.confirmPassword}
                  setValue={setForm}
                  setTouched={setTouched}
                  handleWarningData={handleWarningData}
                  isTouched={isTouched}
                  requiredMessage={t('user.pleaseEnterPassword')}
                  required
                  clearInput
                  isEye
                />
                
                {validateConfirmPassword() && (
                  <span className='error-label'>{validateConfirmPassword()}</span>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className='button-group'>
          <IonButton 
            className='orange-btn' 
            expand='block'
            disabled={disabledTerm()} 
            onClick={handleSubmit}
          >
            {getSubmitButtonText()}
          </IonButton>
          
          <IonButton 
            className='white-btn mg-t-10' 
            fill='clear' 
            expand='block'
            onClick={onClose}
          >
            {t('login.cancel')}
          </IonButton>
        </div>
      </IonContent>
    </IonModal>
  );
};

export default VerificationModal; 